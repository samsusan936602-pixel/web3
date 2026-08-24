# Orbit Desk Storefront - 修复清单

生成时间: 2026-07-07
分支: codex/web3-desktop-accessories

---

## P0 - 立即修复

### 1. formatPrice 精度丢失

文件: `src/lib/catalog.ts` 第 9-15 行

问题: `maximumFractionDigits: 0` 把 $89.99 格式化为 $90，价格显示不精确。

修复:

```ts
export function formatPrice(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2
  }).format(amount);
}
```

---

### 2. StorefrontProvider 中 session 读取缺少错误保护

文件: `src/components/StorefrontProvider.tsx` 第 82-83 行

问题: `sanitizeDemoSession(JSON.parse(savedSession))` 在 try-catch 块外部，如果 session 数据损坏不会进入 catch。

修复: 把 session 读取移入 try 块:

```ts
useEffect(() => {
  const gpcDetected = Boolean((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl);
  try {
    const savedCart = JSON.parse(window.localStorage.getItem(cartStorageKey) ?? "[]");
    for (const line of sanitizeCartLines(savedCart)) {
      dispatchCart({ type: "add", ...line });
    }

    const savedPrivacy = window.localStorage.getItem(privacyStorageKey);
    if (savedPrivacy) {
      setPrivacy(sanitizePrivacyPreferences(JSON.parse(savedPrivacy), gpcDetected));
      setConsentReady(true);
    } else {
      setPrivacy(createDefaultPrivacyPreferences(gpcDetected));
    }

    const savedSession = window.localStorage.getItem(sessionStorageKey);
    if (savedSession) {
      setSessionState(sanitizeDemoSession(JSON.parse(savedSession)));
    }
  } catch {
    setPrivacy(createDefaultPrivacyPreferences(gpcDetected));
  } finally {
    setHydrated(true);
  }
}, []);
```

---

### 3. handleAddKit 重复触发 setCartOpen

文件: `src/components/ProductDetailClient.tsx` 第 72-78 行

问题: `addLine` 和 `addProduct` 都调用 `setCartOpen(true)`，导致两次状态更新。

修复: 先收集所有要添加的产品，再统一处理:

```ts
function handleAddKit() {
  if (!selectedVariant) return;
  addLine(product.id, selectedVariant.id, 1);
  recommendations.bundleProducts.forEach((p) => {
    const variant = getDefaultVariant(p);
    dispatchCart({ type: "add", productId: p.id, variantId: variant.id, quantity: 1 });
  });
  setCartOpen(true);
  setNotice(`${product.name} and paired setup pieces added to your cart preview.`);
  window.setTimeout(() => setNotice(""), 2600);
}
```

需要在组件顶部 import `getDefaultVariant` 和 `dispatchCart`:

```ts
import {
  createEmptyCart,
  getDefaultVariant,
  reduceCart,
  sanitizeCartLines,
  selectCartLineDetails,
  selectCartTotals,
  type StoredCartLine
} from "@/lib/cart-store";
```

然后在组件中从 context 获取 dispatch:

```ts
const { addLine, addProduct, cartLines, setCartOpen } = useStorefront();
// 或者直接在 StorefrontProvider 中添加一个 dispatchCart 方法
```

更简单的方案是在 StorefrontProvider 中暴露一个 `addProducts` 方法:

```ts
addProducts(items: { productId: string; variantId: string }[]) {
  items.forEach(({ productId, variantId }) => {
    dispatchCart({ type: "add", productId, variantId, quantity: 1 });
  });
  setCartOpen(true);
}
```

---

## P1 - 尽快修复

### 4. checkout-simulation 折扣精度

文件: `src/lib/checkout-simulation.ts` 第 72 行

问题: `Math.round(subtotal * 0.1)` 浮点数乘法后取整，边界情况可能产生 1 cent 偏差。

修复:

```ts
const discount = normalizedPromo === "DESK10" ? Math.round(subtotal * 10) / 100 : 0;
```

### 5. SearchDialog Link onClick 不阻止默认导航

文件: `src/components/SearchDialog.tsx` 第 95 行

问题: Next.js `Link` 的 `onClick` 可能不会阻止浏览器默认跳转，导致搜索面板未关闭就跳转了。

修复:

```tsx
<Link
  key={item.slug}
  href={`/categories/${item.slug}`}
  onMouseUp={() => setSearchOpen(false)}
>
```

或者改用 router.push:

```tsx
const router = useRouter();
// ...
<a
  key={item.slug}
  href={`/categories/${item.slug}`}
  onClick={(e) => {
    e.preventDefault();
    setSearchOpen(false);
    router.push(`/categories/${item.slug}`);
  }}
>
```

### 6. catalog-utils 选项名称大小写敏感

文件: `src/lib/catalog-utils.ts` 第 15-16 行

问题: `visualOptionNames = new Set(["Finish", "Color"])` 硬编码大写，如果产品数据用小写就不会匹配。

修复: 改为不区分大小写的匹配:

```ts
const VISUAL_OPTION_PATTERNS = ["finish", "color"];
const SIZE_OPTION_PATTERNS = ["size", "profile", "pack"];

function matchesOptionName(name: string, patterns: string[]) {
  return patterns.some((p) => name.toLowerCase() === p);
}

// 在 getOptionValues 中使用:
product.options.filter((option) => matchesOptionName(option.name, VISUAL_OPTION_PATTERNS))
```

### 7. merchandising FAQ 含 "Not yet" 硬编码声明

文件: `src/lib/merchandising.ts` 第 193-194 行

问题: FAQ 明确写着 "Not yet. Cart and checkout remain local preview flows"，上线后应移除或参数化。

修复: 将 FAQ 改为从外部传入:

```ts
const defaultStory: Omit<ProductStory, "slug" | "eyebrow" | "gallery"> = {
  // ...
  faq: [],  // 留空，由调用方填充
  // ...
};

// 在 getHomeMerchandising 或页面组件中传入具体 FAQ:
faq: [
  {
    question: "Is this ready for production checkout?",
    answer: process.env.NODE_ENV === "production"
      ? "Yes. Cart and checkout are fully connected."
      : "Not yet. Cart and checkout remain local preview flows until live payments and order storage are connected."
  }
]
```

### 8. getRelatedProducts 排序无确定性

文件: `src/lib/catalog.ts` 第 33-38 行

问题: 按 catalog.json 中的顺序取前 4 个，没有价格或相关性排序，每次导入新数据后结果不可预测。

修复: 加入价格排序作为第二关键字:

```ts
export function getRelatedProducts(product: Product) {
  return products
    .filter((candidate) => candidate.category === product.category && candidate.id !== product.id)
    .sort((a, b) => a.price - b.price)
    .concat(
      products
        .filter((candidate) => candidate.category !== product.category)
        .sort((a, b) => a.price - b.price)
    )
    .slice(0, 4);
}
```

---

## P2 - 改善项

### 9. CSS 文件拆分

文件: `src/app/globals.css` (3143 行, ~54KB)

问题: 所有样式在一个文件中，维护困难。

建议: 拆分为:
- `globals.css` - 变量、重置、全局样式
- `components/header.css` - 导航栏
- `components/product-grid.css` - 卡片、网格
- `components/dialogs.css` - CartDrawer, SearchDialog, CookieConsent
- `pages/checkout.css` - 结账表单
- `pages/pdp.css` - 产品详情页
- `pages/account.css` - 账户页

### 10. alt 文本优化

多处 `<img alt="">` 用于商品图片。虽然装饰性图片用空 alt 是正确的，但以下场景应提供有意义的 alt:

- `ProductCard` 缩略图: `alt={product.name}`
- `CartDrawer` 商品图: `alt={entry.product.name}`
- `CartPageClient` 商品图: `alt={line.product.name}`

### 11. sitemap lastModified 统一日期

文件: `src/app/sitemap.ts`

问题: 所有条目使用 `new Date("2026-07-07")`。

建议: 对产品页使用产品数据的更新时间，对政策页使用 `policy.lastUpdated`。

### 12. catalog.json 体积监控

文件: `data/catalog.json` (~315KB)

建议: 当产品数超过 200 时，考虑:
- 将 catalog 拆分为 per-category 文件
- 首页只加载 featured products
- 其他通过路由按需加载

---

## 验证步骤

修复完成后执行:

```bash
npm run typecheck   # TypeScript 编译检查
npm run build        # 静态导出构建
npm run test         # 单元测试
```

手动验证:
1. 商品价格显示是否正确（带小数，如 $89.99）
2. 损坏的 localStorage 数据不会导致页面崩溃
3. 套餐加入购物车只打开一次侧边栏
4. 促销码折扣计算精确到分
5. 搜索面板关闭后再点击分类链接能正确跳转
6. 不同大小写的选项名称能被正确筛选
