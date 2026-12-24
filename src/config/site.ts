export const LOGO_URL = "/01-brand/official-logo.webp";

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop", dropdown: true },
  { href: "/build-your-jig", label: "Build Your Jig" },
  { href: "/custom-colors", label: "Custom Colors" },
  { href: "/fit-index", label: "Bait & Hook Fit Index" },
  { href: "/wholesale", label: "Wholesale / Dealers" },
  { href: "/about", label: "About 132" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
  { href: "/shipping-returns", label: "Shipping & Returns" },
] as const;

export const SHOP_LINKS = [
  { href: "/shop", label: "Shop All", key: "all" },
  { href: "/shop?category=football-swing-jigs", label: "Football Swing Jigs", key: "football-swing-jigs" },
  { href: "/shop?category=weedless-football-swim-jigs", label: "Weedless Football Swim Jigs", key: "weedless-football-swim-jigs" },
  { href: "/shop?collection=limited-drops", label: "Limited Color Drops", key: "limited-drops" },
  { href: "/shop?collection=collab-packs", label: "Collaboration Packs", key: "collab-packs" },
];

/** Defaults used when DB has no settings yet. Admin overrides everything here. */
export const DEFAULT_SETTINGS = {
  announcement: {
    left: "Wilmington, CA | LA Harbor • SoCal Coast",
    center: "Shop Jigs from $6.49",
    enabled: true,
  },
  contact: {
    email: "wilmingtonbaitworks132@gmail.com",
    phone: "+1 (424) 251-1385",
    location: "Wilmington, California",
    instagram: "_1.3.2",
    instagramUrl: "https://www.instagram.com/_1.3.2/",
  },
  hero: {
    line1: "Built Local.",
    line2: "Fished Everywhere.",
    description:
      "132 Custom Tackle is an independent tackle brand from Wilmington, California. We make affordable jigs for the waters we fish around LA Harbor and along the SoCal coast.",
    tagline: "Where Predators Become",
    taglineAccent: "PREY!",
    image: "/02-homepage/hero-desktop-02.webp",
    mobileImage: "/02-homepage/hero-mobile-01.webp",
  },
  logo: LOGO_URL,
  features: { wilmingtonBaitworks: false, buildABait: false, customerAccounts: false },
  checkoutEnabled: false,
  shipping: {
    methods: [] as { key: string; label: string; rateCents: number; active: boolean }[],
    approved: false,
  },
  tax: { enabled: false, ratePercent: 0, approved: false },
  seo: {
    title: "132 Custom Tackle | Built Local. Fished Everywhere.",
    description:
      "Affordable football swing jigs and weedless football swim jigs from Wilmington, California. Built for LA Harbor and the SoCal coast.",
  },
};
export type SiteSettingsData = typeof DEFAULT_SETTINGS;
