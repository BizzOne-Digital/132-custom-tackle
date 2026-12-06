import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { getSettings } from "@/lib/settings";
import { getCatalog } from "@/services/catalog";

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const [s, catalog] = await Promise.all([getSettings(), getCatalog()]);
  // Only show shop categories/collections that have published products
  const keys = new Set<string>();
  for (const p of catalog) { if (p.categorySlug) keys.add(p.categorySlug); p.collections.forEach((c) => keys.add(c)); }
  return (
    <CartProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:rounded focus:bg-glow focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <AnnouncementBar s={s} />
      <Header logo={s.logo} shopKeys={[...keys]} instagramUrl={s.contact.instagramUrl} />
      <main id="main">{children}</main>
      <Footer s={s} />
      <CartDrawer />
    </CartProvider>
  );
}
