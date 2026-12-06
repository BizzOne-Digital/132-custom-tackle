import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db/connect";
import { findOrderByToken, publicOrder } from "@/services/orders";
import { OrderView } from "@/components/checkout/OrderView";

export const dynamic = "force-dynamic";
export const metadata = { title: "Order Confirmation", robots: { index: false } };

/** Guest access requires the unguessable token from the checkout redirect / email. */
export default async function Confirmation({ params, searchParams }: { params: Promise<{ orderNumber: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ orderNumber }, { t }] = await Promise.all([params, searchParams]);
  await connectDB();
  const o = await findOrderByToken(orderNumber, t ?? "");
  if (!o) notFound();
  return <section className="container-x py-14"><OrderView o={publicOrder(o)} clearCart /></section>;
}
