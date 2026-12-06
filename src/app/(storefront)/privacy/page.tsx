export const metadata = { title: "Privacy Policy" };
export default function Privacy() {
  return (
    <section className="container-x max-w-3xl py-16">
      <h1 className="h-display text-5xl">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted">Draft — pending client and legal review before launch.</p>
      <div className="mt-6 space-y-4 text-zinc-700">
        <p>We collect the information you provide when you place an order, submit a form or subscribe to updates (such as name, email, phone and shipping address) to fulfill orders and respond to inquiries.</p>
        <p>Payment card details are processed by our payment provider and are never stored on our servers.</p>
        <p>We do not sell your personal information. You may unsubscribe from emails at any time.</p>
      </div>
    </section>
  );
}
