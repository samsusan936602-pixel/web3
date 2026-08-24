import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { issue } from "./schema.mjs";

const WATERMARK_TOKENS = /\b(watermark|watermarked|logo|seller|supplier|ali(express)?|1688|taobao)\b/i;
const SUPPORTED_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);

export async function auditProductImages(product, options = {}) {
  const repoRoot = options.repoRoot ?? process.cwd();
  const minImages = options.minImages ?? 2;
  const images = Array.isArray(product.images) ? product.images : [];
  const issues = [];
  const audited = [];

  if (images.length < minImages) {
    issues.push(issue("too-few-images", `${product.slug ?? "product"} needs at least ${minImages} local images`, { count: images.length }));
  }

  const seen = new Set();
  for (const image of images) {
    if (seen.has(image)) {
      issues.push(issue("duplicate-image", `Duplicate image path ${image}`, { image }));
      continue;
    }
    seen.add(image);

    if (typeof image !== "string" || !image.startsWith("/images/")) {
      issues.push(issue("non-local-image", `Image must be a local /images path`, { image }));
      continue;
    }

    if (WATERMARK_TOKENS.test(path.basename(image))) {
      issues.push(issue("suspicious-watermark-name", `Image filename looks like it may contain supplier or watermark branding`, { image }));
    }

    const extension = path.extname(image).toLowerCase();
    if (!SUPPORTED_EXTENSIONS.has(extension)) {
      issues.push(issue("unsupported-image-type", `Unsupported image extension ${extension}`, { image }));
      continue;
    }

    const absolutePath = path.join(repoRoot, "public", image.replace(/^\/+/, ""));
    try {
      const fileInfo = await stat(absolutePath);
      const buffer = await readFile(absolutePath);
      const dimensions = getImageDimensions(buffer, extension);
      if (!dimensions) {
        issues.push(issue("unknown-image-dimensions", `Could not read image dimensions`, { image }));
        continue;
      }
      audited.push({ path: image, width: dimensions.width, height: dimensions.height, bytes: fileInfo.size });
    } catch {
      issues.push(issue("missing-image", `Missing local image ${image}`, { image }));
    }
  }

  return { ok: issues.length === 0, images: audited, issues };
}

function getImageDimensions(buffer, extension) {
  if (extension === ".png") return getPngDimensions(buffer);
  if (extension === ".jpg" || extension === ".jpeg") return getJpegDimensions(buffer);
  if (extension === ".webp") return getWebpDimensions(buffer);
  if (extension === ".gif") return getGifDimensions(buffer);
  return null;
}

function getPngDimensions(buffer) {
  if (buffer.length < 24 || buffer.toString("ascii", 1, 4) !== "PNG") return null;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

function getGifDimensions(buffer) {
  if (buffer.length < 10 || !["GIF87a", "GIF89a"].includes(buffer.toString("ascii", 0, 6))) return null;
  return { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) };
}

function getJpegDimensions(buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;
  let offset = 2;
  while (offset < buffer.length) {
    if (buffer[offset] !== 0xff) return null;
    const marker = buffer[offset + 1];
    const length = buffer.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
    }
    offset += 2 + length;
  }
  return null;
}

function getWebpDimensions(buffer) {
  if (buffer.length < 30 || buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WEBP") return null;
  const type = buffer.toString("ascii", 12, 16);
  if (type === "VP8X") {
    return {
      width: 1 + buffer.readUIntLE(24, 3),
      height: 1 + buffer.readUIntLE(27, 3)
    };
  }
  if (type === "VP8 " && buffer.length >= 30) {
    return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
  }
  if (type === "VP8L" && buffer.length >= 25) {
    const bits = buffer.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return null;
}
