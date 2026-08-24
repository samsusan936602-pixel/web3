export type PolicySection = {
  heading: string;
  body: string[];
};

export type Policy = {
  slug: string;
  title: string;
  summary: string;
  effectiveDate: string;
  lastUpdated: string;
  contact: string;
  notice?: string;
  sections: PolicySection[];
};

const defaultEffectiveDate = "July 11, 2026";
const defaultContact = "support@advenorace.com";

export const policies: Policy[] = [
  {
    slug: "shipping",
    title: "Shipping Policy",
    summary: "Processing times, delivery estimates, delays, failed delivery, and customer options.",
    effectiveDate: defaultEffectiveDate,
    lastUpdated: defaultEffectiveDate,
    contact: defaultContact,
    notice: "Delivery dates are estimates until a carrier confirms shipment.",
    sections: [
      {
        heading: "Where we ship",
        body: [
          "ADVANINCH currently ships eligible orders within the United States. Available shipping regions, carrier methods, rates, and restrictions are confirmed during checkout before an order is submitted.",
          "Some products, battery accessories, oversized items, PO boxes, APO/FPO addresses, or restricted destinations may be unavailable for certain shipping methods."
        ]
      },
      {
        heading: "Processing times",
        body: [
          "Orders are generally processed within 1 to 3 business days after payment authorization and fraud screening. Business days exclude weekends and US holidays.",
          "Orders placed after 2:00 p.m. local fulfillment time may begin processing on the next business day. Processing may take longer during promotions, severe weather, inventory checks, or address verification."
        ]
      },
      {
        heading: "Shipping methods and estimates",
        body: [
          "Standard shipping is generally estimated at 3 to 6 business days after shipment. Express shipping, when offered, is generally estimated at 2 to 3 business days after shipment.",
          "Free shipping thresholds, available methods, rates, and delivery estimates are shown at checkout before an order is submitted. Delivery estimates are not guaranteed unless a guaranteed service is expressly offered for the order."
        ]
      },
      {
        heading: "PO boxes, APO, FPO, and international delivery",
        body: [
          "PO boxes, APO/FPO addresses, freight forwarders, and US territories may require different methods or may be unavailable for some products.",
          "International delivery is not offered unless a shipping destination and method are expressly shown at checkout. Customers are responsible for duties, taxes, brokerage fees, customs charges, and import restrictions when international delivery is offered."
        ]
      },
      {
        heading: "Delays, cancellation, and refunds",
        body: [
          "If we learn that shipment will be materially delayed, we will provide notice and, where required, offer the choice to accept the revised timing or cancel for a refund.",
          "If an order cannot be shipped within the promised or legally required time, we will follow applicable mail, internet, and telephone order rules for delay notices, cancellation rights, and refunds."
        ]
      },
      {
        heading: "Failed delivery and lost packages",
        body: [
          "Customers are responsible for providing a deliverable address and monitoring carrier notices. If a package is returned because the address is incomplete, refused, or unavailable, we may offer reshipment, store credit, or a refund of eligible items after return processing.",
          "For lost or marked-delivered packages, contact us promptly with the order number, shipping address, and carrier details. We may require carrier investigation before replacement or refund."
        ]
      }
    ]
  },
  {
    slug: "returns",
    title: "Returns and Refunds",
    summary: "Return authorization, item condition, exchanges, refunds, damaged items, and final sale rules.",
    effectiveDate: defaultEffectiveDate,
    lastUpdated: defaultEffectiveDate,
    contact: defaultContact,
    notice: "Return eligibility depends on item condition, timing, proof of purchase, and applicable law.",
    sections: [
      {
        heading: "Return window and authorization",
        body: [
          "Most unused products may be returned within 7 days after delivery. Before sending an item back, request a return authorization from customer support and include the order number, product name, reason for return, and photos when relevant.",
          "Items sent without authorization may be delayed, refused, or returned to the sender if we cannot match them to an eligible order. Orders that have not shipped may be canceled by contacting support before fulfillment begins."
        ]
      },
      {
        heading: "Condition requirements",
        body: [
          "Returned items must be unused, clean, undamaged, and returned with original packaging, included accessories, manuals, protective inserts, and any bundled components.",
          "Items damaged by misuse, missing parts, heavy wear, unauthorized modification, or improper packaging may be rejected or subject to a partial refund."
        ]
      },
      {
        heading: "Return shipping, inspection, and refunds",
        body: [
          "Customers are generally responsible for return shipping unless the return is caused by our error, a defective item, or applicable law requires a different result.",
          "After we receive a return, inspection typically takes 3 to 5 business days. Approved refunds are issued to the original payment method. We initiate approved refunds promptly after inspection, and payment providers may take additional time to post the credit.",
          "Original shipping charges are not refundable unless required by law or the return is caused by our error or a defective item."
        ]
      },
      {
        heading: "Exchanges and damaged items",
        body: [
          "Exchanges may be offered when the requested replacement is available. If an exchange is unavailable, we may offer a refund, store credit, repair, replacement, or another legally appropriate remedy.",
          "For items that arrive damaged or defective, contact support promptly with photos of the item, packaging, shipping label, and order number so we can review the claim."
        ]
      },
      {
        heading: "Non-returnable and final sale items",
        body: [
          "Opened hygiene-related items, customized items, clearance items marked final sale, gift cards, downloadable products, and heavily used products are not returnable unless defective or required by law.",
          "This policy does not limit non-waivable rights that customers may have under state, federal, or local consumer protection laws."
        ]
      }
    ]
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    summary: "Personal information categories, use, disclosure, retention, choices, and privacy rights.",
    effectiveDate: defaultEffectiveDate,
    lastUpdated: defaultEffectiveDate,
    contact: "support@advenorace.com",
    notice: "Privacy rights vary by location. We will not discriminate against customers for exercising applicable privacy rights.",
    sections: [
      {
        heading: "Business identity and privacy contact",
        body: [
          "ADVANINCH INC, a Colorado corporation doing business as ADVANINCH, operates this storefront and is responsible for the personal information described in this policy.",
          "Privacy requests may be sent to support@advenorace.com, mailed to 1214 W Myrtle St, Fort Collins, Colorado 80521, United States, or made by calling 818-850-1523."
        ]
      },
      {
        heading: "Personal information categories",
        body: [
          "We may collect identifiers such as name, email, phone number, shipping address, billing address, account credentials, and support contact details.",
          "We may collect commercial information such as cart contents, order history, product interests, return history, warranty requests, and payment confirmation details. Full payment card numbers are processed by the payment provider and are not stored by ADVANINCH."
        ]
      },
      {
        heading: "Collection points and purposes",
        body: [
          "Information may be collected from account forms, checkout, customer support, warranty requests, privacy requests, device interactions, cookie preferences, and communications with us.",
          "We use information to operate the store, process orders, provide support, manage returns and warranties, prevent fraud, improve the site, maintain security, send permitted communications, and comply with legal obligations."
        ]
      },
      {
        heading: "Disclosure categories",
        body: [
          "We may disclose information to payment processors, fulfillment partners, carriers, customer support tools, fraud prevention tools, analytics providers, advertising technology providers where enabled, professional advisers, and authorities when legally required.",
          "We do not sell personal information for money. Certain advertising or cross-context behavioral advertising tools may be considered sale or sharing under California law if enabled."
        ]
      },
      {
        heading: "Sensitive information, children, and retention",
        body: [
          "We do not seek sensitive personal information for ordinary storefront purchases and do not use sensitive personal information to infer characteristics.",
          "The store is not intended for children under 13. We retain personal information only as long as reasonably needed for the disclosed purposes, legal obligations, accounting records, dispute resolution, security, and fraud prevention."
        ]
      },
      {
        heading: "Privacy rights and verification",
        body: [
          "Depending on location, customers may request access, deletion, correction, portability, restriction, objection, withdrawal of consent, or opt out of sale, sharing, or targeted advertising.",
          "We may verify requests by matching information provided with account or order records. Authorized agents may submit requests where permitted, but we may require proof of authorization and may ask the customer to verify identity directly."
        ]
      },
      {
        heading: "Appeals, international visitors, and security",
        body: [
          "Where an appeal right applies, customers may appeal a denied privacy request by contacting privacy support with the original request details.",
          "International visitors understand that information may be processed in the United States and other countries. We use reasonable administrative, technical, and organizational safeguards appropriate to the information handled."
        ]
      }
    ]
  },
  {
    slug: "cookies",
    title: "Cookie Notice",
    summary: "Cookie categories, local storage, consent choices, Global Privacy Control, and regional notes.",
    effectiveDate: defaultEffectiveDate,
    lastUpdated: defaultEffectiveDate,
    contact: "support@advenorace.com",
    notice: "You can update cookie choices through the privacy settings link in the footer.",
    sections: [
      {
        heading: "Cookie and storage categories",
        body: [
          "Necessary cookies and browser storage support cart, checkout, account security, fraud prevention, consent preferences, and site operation.",
          "Analytics cookies help measure site performance and shopping paths. Marketing cookies may support advertising, frequency control, and cross-context behavioral advertising when enabled. Personalization storage may remember display, region, or product preference choices."
        ]
      },
      {
        heading: "LocalStorage and sessionStorage",
        body: [
          "The site may use localStorage or sessionStorage for cart state, privacy preferences, account session continuity, and checkout progress.",
          "Clearing browser storage may remove cart contents, saved preferences, and local account session state."
        ]
      },
      {
        heading: "Third-party tools",
        body: [
          "Production analytics, advertising, payment, fraud prevention, shipping, and customer support tools may set cookies or read browser storage according to their own policies.",
          "Non-essential tools should be disabled until consent is obtained or an applicable opt-out choice is honored where required."
        ]
      },
      {
        heading: "Consent updates and Global Privacy Control",
        body: [
          "Visitors can accept all, reject non-essential categories, or save custom choices. Choices can be changed later through the privacy settings link.",
          "Where required, recognized Global Privacy Control signals should be treated as an opt-out of sale, sharing, and targeted advertising for that browser."
        ]
      },
      {
        heading: "Regional notes",
        body: [
          "EU and UK visitors may be asked for consent before non-essential cookies are used. US visitors may receive opt-out controls for sale, sharing, or targeted advertising depending on applicable law.",
          "Necessary cookies cannot be disabled through the preference center because they are required to provide the site."
        ]
      }
    ]
  },
  {
    slug: "payment-billing",
    title: "Payment and Billing",
    summary: "Payment methods, billing review, card handling, authorization, refunds, and disputes.",
    effectiveDate: defaultEffectiveDate,
    lastUpdated: defaultEffectiveDate,
    contact: "support@advenorace.com",
    notice: "Order totals are shown before submission, including item prices, discounts, shipping estimates, tax estimates, and the final total.",
    sections: [
      {
        heading: "Accepted payment methods",
        body: [
          "Available payment methods are shown during checkout and may include eligible card and wallet options supported by the payment provider.",
          "Payment method availability may vary by billing location, order amount, risk review, device, browser, and payment provider requirements."
        ]
      },
      {
        heading: "Payment processing",
        body: [
          "Payment details are handled by the payment provider. ADVANINCH does not store full card numbers, wallet credentials, or card security codes.",
          "An order may require authorization, fraud screening, address verification, or payment provider review before it is accepted or shipped."
        ]
      },
      {
        heading: "Billing review and taxes",
        body: [
          "Checkout displays item prices, discounts, shipping estimates, estimated taxes, and order total before submission. Tax estimates may change if the shipping address, delivery method, or order contents change.",
          "Customers are responsible for providing accurate billing, shipping, and contact information so that authorization, tax calculation, fulfillment, and customer support can be completed."
        ]
      },
      {
        heading: "Failed authorization and duplicate charges",
        body: [
          "If authorization fails, the order may not be accepted and the customer may be asked to use another eligible payment method.",
          "Temporary authorizations, pending holds, or duplicate pending entries may appear depending on the payment provider or issuing bank. Contact billing support with the order number and payment details that do not include full card numbers."
        ]
      },
      {
        heading: "Refunds and disputes",
        body: [
          "Approved refunds are issued to the original payment method when possible and follow the Returns and Refunds policy, warranty terms, cancellation rules, and applicable law.",
          "Customers should contact support before opening a payment dispute so we can review shipping status, return eligibility, defective items, duplicate charges, or other order concerns."
        ]
      }
    ]
  },
  {
    slug: "terms",
    title: "Terms of Service",
    summary: "Terms for using the site, accounts, orders, product information, acceptable use, and disputes.",
    effectiveDate: defaultEffectiveDate,
    lastUpdated: defaultEffectiveDate,
    contact: defaultContact,
    sections: [
      {
        heading: "Contracting party",
        body: [
          "These Terms of Service form an agreement between you and ADVANINCH INC, a Colorado corporation doing business as ADVANINCH.",
          "ADVANINCH INC may be contacted at 1214 W Myrtle St, Fort Collins, Colorado 80521, United States, by phone at 818-850-1523, or by email at support@advenorace.com."
        ]
      },
      {
        heading: "Eligibility and accounts",
        body: [
          "By using the site, you represent that you are old enough to form a binding contract in your location or that you use the site with consent of a parent or guardian.",
          "You are responsible for maintaining accurate account information, safeguarding credentials, and all activity under your account."
        ]
      },
      {
        heading: "Product information, pricing, and availability",
        body: [
          "We try to display product descriptions, colors, dimensions, compatibility, prices, promotions, and availability accurately, but errors may occur.",
          "We may correct errors, update product information, cancel orders affected by mistakes, or refuse orders where permitted by law."
        ]
      },
      {
        heading: "Orders, acceptance, cancellation, and promotions",
        body: [
          "Submitting an order is an offer to purchase. An order is accepted only when we confirm acceptance or ship the product.",
          "We may cancel or limit orders for suspected fraud, resale activity, restricted destinations, unavailable inventory, payment issues, incorrect pricing, or promotion misuse. Promotions may have separate terms and may be changed or ended where permitted."
        ]
      },
      {
        heading: "Compatibility and customer responsibility",
        body: [
          "Compatibility information is provided to help customers evaluate fit with devices, cases, adapters, operating systems, connector types, and workspace dimensions.",
          "Apple device names are used for compatibility reference only. ADVANINCH is not affiliated with Apple Inc."
        ]
      },
      {
        heading: "Intellectual property and prohibited use",
        body: [
          "The site, brand elements, product content, images, layout, and other materials are owned by ADVANINCH or licensed for use and may not be copied, scraped, reproduced, or used commercially without permission.",
          "You may not misuse the site, interfere with security, attempt unauthorized access, submit unlawful content, violate intellectual property rights, or use the site for fraudulent activity."
        ]
      },
      {
        heading: "Disclaimers, liability, indemnity, and disputes",
        body: [
          "To the fullest extent permitted by law, the site and products are provided subject to published warranty terms and applicable consumer rights. We disclaim implied warranties where permitted.",
          "To the fullest extent permitted by law, ADVANINCH is not liable for indirect, incidental, special, consequential, or punitive damages. You agree to indemnify ADVANINCH for losses arising from your misuse of the site or violation of these terms."
        ]
      },
      {
        heading: "Governing law, termination, and changes",
        body: [
          "These terms are governed by the laws of Colorado, United States, without regard to conflict of law rules, except where local consumer law requires otherwise.",
          "We may suspend access for misuse and may update these terms from time to time. Updated terms apply when posted unless a different effective date is stated."
        ]
      }
    ]
  },
  {
    slug: "accessibility",
    title: "Accessibility Statement",
    summary: "Accessibility goals, support process, known limitations, and remediation approach.",
    effectiveDate: defaultEffectiveDate,
    lastUpdated: defaultEffectiveDate,
    contact: "support@advenorace.com",
    notice: "We aim to respond to accessibility feedback within 5 business days.",
    sections: [
      {
        heading: "Accessibility goal",
        body: [
          "ADVANINCH aims to provide a storefront experience that follows WCAG 2.2 AA practices where reasonably achievable.",
          "Our goals include keyboard access, visible focus states, semantic structure, readable contrast, reduced motion support, clear labels, and responsive layouts."
        ]
      },
      {
        heading: "Known limitations",
        body: [
          "Some third-party tools, payment interfaces, map widgets, embedded media, or assistive technology combinations may not be fully controlled by ADVANINCH.",
          "We work to identify and remediate barriers as they are found and prioritize issues that block shopping, account access, checkout, support, returns, warranties, or privacy choices."
        ]
      },
      {
        heading: "Feedback format",
        body: [
          "When reporting an accessibility issue, include the page URL, device, browser, assistive technology if any, steps to reproduce the issue, expected result, and preferred contact method.",
          "If you cannot complete a purchase, return, warranty claim, privacy request, or support request because of an accessibility barrier, contact us and we will offer reasonable assistance through an alternative channel."
        ]
      },
      {
        heading: "Remediation process",
        body: [
          "Accessibility feedback is reviewed by customer support and product staff, prioritized based on customer impact, and tracked until a reasonable fix or alternative is available.",
          "We may request additional details to reproduce an issue and may confirm resolution with the person who reported it when contact information is provided."
        ]
      }
    ]
  },
  {
    slug: "warranty",
    title: "Warranty",
    summary: "Limited warranty coverage, exclusions, claim process, remedies, and state-law rights.",
    effectiveDate: defaultEffectiveDate,
    lastUpdated: defaultEffectiveDate,
    contact: "support@advenorace.com",
    notice: "This warranty gives you specific legal rights, and you may also have other rights that vary by location.",
    sections: [
      {
        heading: "Coverage",
        body: [
          "Eligible ADVANINCH products include a one-year limited warranty against defects in materials and workmanship under normal personal use.",
          "Warranty coverage begins on the delivery date or purchase date shown in the order record or proof of purchase."
        ]
      },
      {
        heading: "Exclusions",
        body: [
          "The warranty does not cover misuse, abuse, accidents, unauthorized repair or modification, improper installation, normal wear, cosmetic damage, consumables, lost parts, or damage caused by third-party devices, adapters, power conditions, liquid, heat, or travel handling.",
          "Compatibility issues caused by cases, adapters, operating system changes, third-party accessories, or device damage are not covered unless the product itself is defective."
        ]
      },
      {
        heading: "Claim process",
        body: [
          "To request warranty service, contact support with the order number, product name, issue description, photos or video where useful, and proof of purchase.",
          "We may ask for troubleshooting steps, serial or batch information, return of the product, or confirmation that the product was used according to instructions."
        ]
      },
      {
        heading: "Remedies and shipping",
        body: [
          "Approved claims may receive repair, replacement, refund, store credit, parts, or another legally appropriate remedy.",
          "Shipping responsibility depends on the claim, location, applicable law, and whether the product must be returned for inspection."
        ]
      }
    ]
  },
  {
    slug: "do-not-sell-share",
    title: "Do Not Sell or Share",
    summary: "California opt-out rights, Global Privacy Control handling, agents, verification, and re-enabling choices.",
    effectiveDate: defaultEffectiveDate,
    lastUpdated: defaultEffectiveDate,
    contact: "support@advenorace.com",
    notice: "Opt-out choices apply to the browser, device, and account information that can reasonably be associated with the request.",
    sections: [
      {
        heading: "Your opt-out choices",
        body: [
          "California residents may opt out of sale or sharing of personal information and cross-context behavioral advertising as defined by applicable California privacy law.",
          "ADVANINCH does not sell personal information for money. If advertising or analytics tools are used in a way that qualifies as sale or sharing, we provide a way to opt out."
        ]
      },
      {
        heading: "How to submit a request",
        body: [
          "Use the privacy settings link in the footer, the Do Not Sell or Share form, or contact privacy support with the request type and contact information.",
          "Request types may include opt out of sale or sharing, access, deletion, correction, or portability where applicable."
        ]
      },
      {
        heading: "Global Privacy Control",
        body: [
          "Where required, we honor recognized Global Privacy Control signals as an opt-out of sale or sharing for the browser sending the signal.",
          "If you use a different browser or device, you may need to submit the choice again or enable a recognized signal there."
        ]
      },
      {
        heading: "Authorized agents and verification",
        body: [
          "Authorized agents may submit requests where permitted. We may require proof of authorization and may ask the customer to verify identity directly.",
          "Opt-out requests should not require sensitive verification. Access, deletion, correction, and portability requests may require identity verification to protect the account."
        ]
      },
      {
        heading: "Changing your choices",
        body: [
          "You can re-enable optional preferences through privacy settings where available. Re-enabling preferences does not waive rights for prior requests.",
          "We keep a record of privacy choices as needed to honor the request, maintain compliance records, and prevent accidental reactivation."
        ]
      }
    ]
  },
  {
    slug: "prop-65",
    title: "California Proposition 65",
    summary: "California warning framework and product-specific pre-purchase warning placement.",
    effectiveDate: defaultEffectiveDate,
    lastUpdated: defaultEffectiveDate,
    contact: "support@advenorace.com",
    notice: "For more information, visit www.P65Warnings.ca.gov.",
    sections: [
      {
        heading: "California warning framework",
        body: [
          "California Proposition 65 requires clear and reasonable warnings before purchase when a product can expose California consumers to listed chemicals above applicable thresholds.",
          "Warnings may apply to electronics, cables, plastics, coatings, batteries, packaging, adhesives, metals, or other materials depending on product composition."
        ]
      },
      {
        heading: "Online pre-purchase warnings",
        body: [
          "When a product is marked as requiring a Proposition 65 warning, the warning should appear on the product page before purchase and should remain visible in cart and checkout before the order is submitted.",
          "Product-specific warning language should identify the relevant exposure type when required, such as cancer, birth defects, or other reproductive harm."
        ]
      },
      {
        heading: "Warning text",
        body: [
          "A product that requires a warning should display clear warning text and link to www.P65Warnings.ca.gov.",
          "The absence of a warning on a product page does not mean the product is free of listed chemicals. It means ADVANINCH has not identified a warning requirement for that product at the time of publication."
        ]
      },
      {
        heading: "Customer questions",
        body: [
          "Customers with questions about a product warning may contact safety support with the product name, order number if available, and the state where the product will be used.",
          "Product warning determinations may change when product materials, packaging, testing, or legal requirements change."
        ]
      }
    ]
  },
  {
    slug: "product-safety",
    title: "Product Safety",
    summary: "Safety guidance for charging, batteries, heat, cables, mounting, magnets, children, water, disposal, and recalls.",
    effectiveDate: defaultEffectiveDate,
    lastUpdated: defaultEffectiveDate,
    contact: "support@advenorace.com",
    notice: "Stop using any product that becomes unusually hot, damaged, wet, or unstable.",
    sections: [
      {
        heading: "Charging, batteries, and heat",
        body: [
          "Use only appropriate power adapters, cables, and wattage ratings for the product and connected device. Do not cover powered products or use them under bedding, paper, fabric, or other heat-trapping materials.",
          "Disconnect and stop using a product that becomes unusually hot, emits odor, sparks, swells, leaks, or shows visible damage."
        ]
      },
      {
        heading: "Cables, desk mounting, and magnets",
        body: [
          "Inspect cables before use and keep cable paths away from sharp edges, chair wheels, pinch points, pets, and walkways.",
          "Mount stands, shelves, lights, or desk accessories only as instructed. Magnetic products may affect cards, medical devices, magnetic media, or sensors; keep them away from sensitive items."
        ]
      },
      {
        heading: "Children, water, and environment",
        body: [
          "Keep small parts, magnets, batteries, plastic bags, and cables away from children unless supervised by an adult.",
          "Keep powered products dry and away from sinks, spills, bathrooms, pools, outdoor rain, high humidity, and extreme temperatures unless a product is expressly rated for those conditions."
        ]
      },
      {
        heading: "Disposal, recycling, and recalls",
        body: [
          "Dispose of electronics, batteries, packaging, and accessories according to local recycling and waste rules. Do not dispose of lithium batteries in household trash where prohibited.",
          "If a recall or safety notice applies, follow the notice instructions and contact safety support with the product name, order number, and contact information."
        ]
      },
      {
        heading: "Compatibility checks",
        body: [
          "Before purchase and use, confirm the device model, case thickness, connector type, operating system, adapter wattage, desk thickness, load limits, and any product-specific requirements.",
          "Apple device names are used for compatibility reference only. ADVANINCH is not affiliated with Apple Inc."
        ]
      }
    ]
  },
  {
    slug: "legal-notice",
    title: "Legal Notice",
    summary: "Site operator identity, contact information, trademark notices, and product notice boundaries.",
    effectiveDate: defaultEffectiveDate,
    lastUpdated: defaultEffectiveDate,
    contact: "support@advenorace.com",
    notice: "This notice identifies the operator of the ADVANINCH storefront.",
    sections: [
      {
        heading: "Site operator",
        body: [
          "The ADVANINCH storefront is operated by ADVANINCH INC, a Colorado corporation doing business as ADVANINCH.",
          "Legal business address: 1214 W Myrtle St, Fort Collins, Colorado 80521, United States.",
          "Colorado entity ID: 20261604402. Entity type: Corporation. Jurisdiction of formation: Colorado.",
          "Authorized business representative: Aanchal Advani. Legal business phone: 818-850-1523."
        ]
      },
      {
        heading: "Contact information",
        body: [
          "Customer support: support@advenorace.com.",
          "Legal notices and billing questions: support@advenorace.com."
        ]
      },
      {
        heading: "Merchant category and products",
        body: [
          "ADVANINCH sells desk organization, charging, cable-management, travel, keyboard, mat, stand, and USB-C workspace accessories.",
          "ADVANINCH does not offer counterfeit goods, prescription products, age-restricted products, financial services, regulated medical products, weapons, controlled substances, or other restricted products through this storefront."
        ]
      },
      {
        heading: "Product and trademark notices",
        body: [
          "ADVANINCH product names, site content, images, layouts, and brand elements are owned by ADVANINCH or used with permission.",
          "Third-party product, device, and platform names are used only to describe compatibility, connector type, or customer setup context."
        ]
      },
      {
        heading: "Apple compatibility notice",
        body: [
          "Apple device names are used for compatibility reference only. ADVANINCH is not affiliated with Apple Inc.",
          "No statement on this site should be read as Apple authorization, certification, sponsorship, or endorsement."
        ]
      }
    ]
  }
];

export function getPolicy(slug: string) {
  return policies.find((policy) => policy.slug === slug);
}
