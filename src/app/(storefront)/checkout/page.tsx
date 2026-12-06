import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default function CheckoutPage() {
  return <Suspense fallback={<div className="container-x py-20"><div className="skeleton h-96" /></div>}><CheckoutClient /></Suspense>;
}
