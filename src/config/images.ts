/**
 * Site imagery (served from /public). These are AI-generated CONCEPT images
 * — obtain client approval / replace with real photography before launch.
 * Hero image can also be overridden from Admin → Settings → Homepage.
 */
export const IMG = {
  heroDesktop: "/02-homepage/hero-desktop-02.webp",
  heroMobile: "/02-homepage/hero-mobile-01.webp",
  swingBanner: "/03-category-banners/football-swing-jigs-01.webp",
  swimBanner: "/03-category-banners/weedless-swim-jigs-01.webp",
  shopHero: "/06-page-banners/shop-tackle-sunset.webp",
  buildHero: "/06-page-banners/build-your-jig-rocks-water.webp",
  aboutHero: "/06-page-banners/about-harbor.webp",
  customColorsHero: "/06-page-banners/custom-colors-01.webp",
  customColorsSide: "/06-page-banners/custom-colors-02.webp",
  fitHero: "/06-page-banners/fit-index-banner.webp",
  wholesaleHero: "/06-page-banners/harbor-graffiti.webp",
  faqHero: "/06-page-banners/shop-banner-alternative.webp",
  shippingHero: "/07-community-and-about/fishing-boats-harbor.webp",
  contact: "/06-page-banners/contact-harbor.webp",
  wilmingtonMono: "/06-page-banners/built-in-wilmington-monochrome.webp",
  harborAngler: "/07-community-and-about/harbor-angler.webp",
  harborAnglerMono: "/07-community-and-about/harbor-angler-monochrome.webp",
  shoreFishing: "/07-community-and-about/shore-fishing.webp",
  community: "/07-community-and-about/fishing-community.webp",
  socalCoast: "/07-community-and-about/socal-coast.webp",
  colorHeads: "/09-extra-reference-concepts/color-head-assortment.webp",
  baitworks: "/08-rigged-bait-concepts/underwater-bait.webp",
};

export const TEMP_GALLERY = [
  { src: "/07-community-and-about/angler-catch.webp", alt: "Angler on a kayak holding a largemouth bass at LA Harbor" },
  { src: "/07-community-and-about/fishing-community.webp", alt: "Local anglers on the harbor rocks at sunset" },
  { src: "/08-rigged-bait-concepts/underwater-weedless-jig.webp", alt: "Weedless swim jig underwater" },
  { src: "/07-community-and-about/shore-fishing.webp", alt: "Shore angler casting along the SoCal coast" },
  { src: "/07-community-and-about/harbor-angler-monochrome.webp", alt: "Angler resting on the harbor breakwall" },
  { src: "/08-rigged-bait-concepts/rigged-craw.webp", alt: "Jig rigged with a craw trailer" },
  { src: "/07-community-and-about/harbor-angler.webp", alt: "Angler fishing the harbor rocks" },
  { src: "/07-community-and-about/socal-coast.webp", alt: "Rocky Southern California coastline" },
  { src: "/08-rigged-bait-concepts/underwater-bait.webp", alt: "Rigged soft plastic underwater" },
  { src: "/07-community-and-about/fishing-boats-harbor.webp", alt: "Fishing boats in the harbor at sunset" },
];

/** Specialty finish examples shown until the admin Finish Gallery has entries. */
export const FINISH_EXAMPLES = [
  ["Black / Purple", "/05-weedless-jig-product-concepts/black-purple-01.webp"],
  ["Black / Blue", "/05-weedless-jig-product-concepts/black-blue.webp"],
  ["Olive / Chartreuse", "/05-weedless-jig-product-concepts/olive-chartreuse.webp"],
  ["Purple Glitter", "/05-weedless-jig-product-concepts/purple-glitter-02.webp"],
  ["Orange / Purple", "/05-weedless-jig-product-concepts/orange-purple.webp"],
  ["Olive / Gold / Purple", "/05-weedless-jig-product-concepts/olive-gold-purple.webp"],
] as const;
