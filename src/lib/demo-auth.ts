export type DemoProfile = {
  email: string;
  firstName: string;
  lastName: string;
};

export type DemoAddress = {
  id: string;
  name: string;
  line1: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
};

export type DemoOrder = {
  id: string;
  orderNumber: string;
  status: string;
  placedAt: string;
  total: number;
  items: string[];
  timeline: string[];
  returnEligible: boolean;
};

export type DemoReturn = {
  id: string;
  orderNumber: string;
  status: string;
  reason: string;
};

export type DemoWarrantyClaim = {
  id: string;
  productName: string;
  status: string;
  issue: string;
};

export type DemoSession = {
  isAuthenticated: boolean;
  mode: "signin" | "register";
  profile: DemoProfile;
  orders: DemoOrder[];
  addresses: DemoAddress[];
  returns: DemoReturn[];
  warrantyClaims: DemoWarrantyClaim[];
};

export function createDemoSession(email: string, mode: "signin" | "register" = "signin"): DemoSession {
  const safeEmail = email.trim().toLowerCase();
  return {
    isAuthenticated: true,
    mode,
    profile: {
      email: safeEmail,
      firstName: mode === "register" ? "New" : "Orbit",
      lastName: "Customer"
    },
    orders: createDemoOrders(),
    addresses: [
      {
        id: "addr-home",
        name: "Home desk",
        line1: "42 Setup Lane",
        city: "Austin",
        region: "TX",
        postalCode: "78701",
        country: "US"
      }
    ],
    returns: [
      {
        id: "ret-1007",
        orderNumber: "AN-1007",
        status: "Return started",
        reason: "Changed setup layout"
      }
    ],
    warrantyClaims: [
      {
        id: "war-1004",
        productName: "Quiet Keyboard Kit",
        status: "Under review",
        issue: "Key response check"
      }
    ]
  };
}

export function createSignedOutSession(): DemoSession {
  return {
    isAuthenticated: false,
    mode: "signin",
    profile: { email: "", firstName: "", lastName: "" },
    orders: [],
    addresses: [],
    returns: [],
    warrantyClaims: []
  };
}

export function sanitizeDemoSession(value: unknown): DemoSession {
  if (!value || typeof value !== "object") return createSignedOutSession();
  const candidate = value as Partial<DemoSession>;
  if (!candidate.isAuthenticated) return createSignedOutSession();
  const seeded = createDemoSession(candidate.profile?.email ?? "desk@example.com", candidate.mode ?? "signin");
  return {
    ...seeded,
    ...candidate,
    profile: { ...seeded.profile, ...candidate.profile },
    orders: Array.isArray(candidate.orders) ? candidate.orders.map((order, index) => ({
      ...seeded.orders[index % seeded.orders.length],
      ...order
    })) : seeded.orders,
    addresses: Array.isArray(candidate.addresses) ? candidate.addresses : seeded.addresses,
    returns: Array.isArray(candidate.returns) ? candidate.returns : seeded.returns,
    warrantyClaims: Array.isArray(candidate.warrantyClaims) ? candidate.warrantyClaims : seeded.warrantyClaims
  };
}

export function updateDemoProfile(session: DemoSession, profile: Partial<DemoProfile>): DemoSession {
  return {
    ...session,
    profile: {
      ...session.profile,
      ...profile,
      email: profile.email ? profile.email.trim().toLowerCase() : session.profile.email
    }
  };
}

export function addDemoAddress(session: DemoSession, address: Omit<DemoAddress, "id">): DemoSession {
  return {
    ...session,
    addresses: [
      ...session.addresses,
      {
        ...address,
        id: `addr-${session.addresses.length + 1}`
      }
    ]
  };
}

export function updateDemoAddress(session: DemoSession, id: string, updates: Partial<Omit<DemoAddress, "id">>): DemoSession {
  return {
    ...session,
    addresses: session.addresses.map((address) => (address.id === id ? { ...address, ...updates } : address))
  };
}

export function deleteDemoAddress(session: DemoSession, id: string): DemoSession {
  return {
    ...session,
    addresses: session.addresses.filter((address) => address.id !== id)
  };
}

export function createReturnPreview(session: DemoSession, orderNumber: string, reason: string): DemoSession {
  return {
    ...session,
    returns: [
      ...session.returns,
      {
        id: `ret-${session.returns.length + 1}`,
        orderNumber,
        status: "Return started",
        reason
      }
    ]
  };
}

export function createWarrantyPreview(session: DemoSession, productName: string, issue: string): DemoSession {
  return {
    ...session,
    warrantyClaims: [
      ...session.warrantyClaims,
      {
        id: `war-${session.warrantyClaims.length + 1}`,
        productName,
        status: "Submitted",
        issue
      }
    ]
  };
}

export function signOutDemoSession(session: DemoSession): DemoSession {
  return {
    ...session,
    isAuthenticated: false
  };
}

function createDemoOrders(): DemoOrder[] {
  return [
    {
      id: "order-1007",
      orderNumber: "AN-1007",
      status: "Delivered",
      placedAt: "2026-06-18",
      total: 236,
      items: ["Arc Magnetic Charge Dock", "Frame Layer Desk Mat"],
      timeline: ["Order placed", "Packed", "Shipped", "Delivered"],
      returnEligible: true
    },
    {
      id: "order-1004",
      orderNumber: "AN-1004",
      status: "In transit",
      placedAt: "2026-06-28",
      total: 142,
      items: ["Quiet Keyboard Kit"],
      timeline: ["Order placed", "Packed", "In transit"],
      returnEligible: false
    }
  ];
}
