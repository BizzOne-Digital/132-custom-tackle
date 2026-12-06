const B = process.env.BASE_URL || "http://localhost:3132"; let pass = 0, fail = 0;
const t = (name, ok, info = "") => { ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"} ${name} ${ok ? "" : info}`); };
const j = (p, body, h = {}) => fetch(B + p, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", Origin: B, ...h }, body: body && JSON.stringify(body) }).then(async (r) => ({ s: r.status, b: await r.json().catch(() => null), h: r.headers }));

for (const p of ["/", "/shop", "/shop/football-swing-jig-3-pack", "/shop/weedless-football-swim-jig", "/build-your-jig", "/custom-colors", "/fit-index", "/wholesale", "/about", "/faq", "/contact", "/shipping-returns", "/cart", "/checkout", "/track-order", "/sitemap.xml", "/robots.txt"]) {
  const r = await fetch(B + p); t(`GET ${p} 200`, r.status === 200, r.status);
}
t("optional baitworks hidden", (await fetch(B + "/wilmington-baitworks")).status === 404);
t("admin redirects to login", (await fetch(B + "/admin", { redirect: "manual" })).status >= 300);

const html = await (await fetch(B + "/build-your-jig")).text();
t("no private data in builder HTML", !/privateSku|supplier|productionSku/i.test(html));
const shop = await (await fetch(B + "/shop/football-swing-jig-3-pack")).text();
t("no private data in product HTML", !/privateSku|supplier|productionSku/i.test(shop));
t("6/0 not offered in product html variants", !shop.includes('"hookSize":"6/0"'));

// pull ids via admin
const login = await fetch(B + "/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json", Origin: B }, body: JSON.stringify({ email: "admin@test.local", password: "TestPassword123!" }) });
const cookie = login.headers.get("set-cookie")?.split(";")[0]; t("admin login", login.status === 200 && !!cookie);
const bad = await j("/api/admin/login", { email: "admin@test.local", password: "wrong" }); t("bad login rejected", bad.s === 401);
t("admin API without cookie 401", (await j("/api/admin/r/products")).s === 401);
const A = { Cookie: cookie };
const prods = (await j("/api/admin/r/products", null, A)).b.items;
const swing = prods.find((p) => p.family === "swing"), swim = prods.find((p) => p.family === "swim");
const vs = (await j(`/api/admin/builder?product=${swing._id}`, null, A)).b.variants;
const v = vs.find((x) => x.weightKey === "1-8" && x.hookModelKey === "bkk-9004" && x.hookSize === "2/0");
const swimV = (await j(`/api/admin/builder?product=${swim._id}`, null, A)).b.variants[0];

// set a private SKU and verify it never leaks
const color = swing.colors[3];
await fetch(`${B}/api/admin/r/colors/${color}`, { method: "PATCH", headers: { "Content-Type": "application/json", Origin: B, ...A }, body: JSON.stringify({ privateSku: "132-PT-74", supplier: "SecretPaintCo" }) });
const item = { productId: swing._id, variantId: v._id, colorId: color, quantity: 2 };
const q = await j("/api/quote", { items: [item] });
t("quote price 1/8oz = $6.49 x2", q.b?.quote?.subtotalCents === 1298, JSON.stringify(q.b).slice(0, 200));
t("quote hides private SKU", !JSON.stringify(q.b).includes("132-PT-74") && !JSON.stringify(q.b).includes("SecretPaint"));
const pubHtml = await (await fetch(B + "/shop/football-swing-jig-3-pack")).text();
t("product page hides private SKU", !pubHtml.includes("132-PT-74"));
t("quote: missing color rejected", (await j("/api/quote", { items: [{ ...item, colorId: undefined }] })).b.quote.problems.length > 0);
t("quote: wrong product/variant rejected", (await j("/api/quote", { items: [{ ...item, productId: swim._id }] })).b.quote.problems.length > 0);
t("quote: over-stock rejected", (await j("/api/quote", { items: [{ ...item, quantity: 50 }] })).b.quote.problems.length > 0);

const order = { items: [item], customer: { name: "Test Buyer", email: "buyer@test.local" }, shippingAddress: { line1: "1 Harbor Blvd", city: "Wilmington", state: "CA", postalCode: "90744", country: "US" }, billingSame: true, idempotencyKey: "test-" + Date.now() + "-abcdef" };
t("checkout blocked while disabled", (await j("/api/checkout", order)).s === 403);

// enable checkout + shipping
const st = (await j("/api/admin/settings", null, A)).b.settings;
st.checkoutEnabled = true; st.shipping.methods = [{ key: "std", label: "Standard", rateCents: 500, active: true }];
const sv = await fetch(B + "/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json", Origin: B, ...A }, body: JSON.stringify(st) }); t("settings saved", sv.status === 200);
// discount
await j("/api/admin/r/discounts", { code: "TEST10", type: "percent", value: 10, active: true }, A);
const qd = await j("/api/quote", { items: [item], discountCode: "test10" }); t("discount 10% applied", qd.b.quote.discountCents === 130, JSON.stringify(qd.b.quote).slice(0,300));
const co = await j("/api/checkout", { ...order, discountCode: "TEST10" });
t("checkout creates order", co.s === 200 && co.b.redirectUrl?.includes("/order-confirmation/"), JSON.stringify(co.b));
t("duplicate idempotency rejected", (await j("/api/checkout", order)).s === 409);
const conf = await fetch(co.b.redirectUrl.replace("http://localhost:3132", B)); const ct = await conf.text();
t("confirmation page works with token", conf.status === 200 && ct.includes("Order Received"));
t("confirmation hides private SKU", !ct.includes("132-PT-74"));
const num = co.b.redirectUrl.split("/order-confirmation/")[1].split("?")[0];
t("confirmation without token 404", (await fetch(`${B}/order-confirmation/${num}`)).status === 404);
const vAfter = (await j(`/api/admin/builder?product=${swing._id}`, null, A)).b.variants.find((x) => x._id === v._id);
t("inventory reserved (25→23)", vAfter.stock === 23, vAfter.stock);
const ol = (await j("/api/admin/orders", null, A)).b.items[0];
t("order total = 1298-130+500", ol.totalCents === 1668, ol.totalCents);
const lk = await j("/api/orders/lookup", { orderNumber: num, email: "buyer@test.local" }); t("track order", lk.s === 200 && !JSON.stringify(lk.b).includes("132-PT-74"));
t("track order wrong email", (await j("/api/orders/lookup", { orderNumber: num, email: "x@y.com" })).s === 404);
const prodSheet = await (await fetch(`${B}/admin/orders/${ol._id}/production`, { headers: A })).text();
t("production sheet shows private SKU", prodSheet.includes("132-PT-74"));
// cancel releases inventory
await fetch(`${B}/api/admin/orders/${ol._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Origin: B, ...A }, body: JSON.stringify({ status: "cancelled" }) });
const vRel = (await j(`/api/admin/builder?product=${swing._id}`, null, A)).b.variants.find((x) => x._id === v._id);
t("cancel releases inventory", vRel.stock === 25, vRel.stock);

// swim jig needs skirt + head
t("swim requires skirt/head", (await j("/api/quote", { items: [{ productId: swim._id, variantId: swimV._id, quantity: 1 }] })).b.quote.problems.length > 0);
t("swim valid", (await j("/api/quote", { items: [{ productId: swim._id, variantId: swimV._id, headColorId: swim.headColors[0], skirtId: swim.skirts[0], quantity: 1 }] })).b.quote.subtotalCents > 0);

// builder rejects incompatible
const br = await fetch(B + "/api/admin/builder", { method: "PUT", headers: { "Content-Type": "application/json", Origin: B, ...A }, body: JSON.stringify({ product: swing._id, rows: [{ weightKey: "1-8", hookModelKey: "bkk-9004", hookSize: "7/0", packKey: "3-pack", priceCents: 100, stock: 1, approved: true, active: true }] }) }).then((r) => r.json());
t("builder rejects incompatible combo", br.errors?.length === 1);

// forms
const ff = await j("/api/forms/fit-submission", { name: "A", email: "a@b.com", baitMaker: "M", baitModel: "X", baitLength: "4", hookBrand: "BKK", hookModel: "9004", hookSize: "3/0" });
t("fit submission accepted", ff.s === 200);
t("fit submission not public", !(await (await fetch(B + "/fit-index")).text()).includes(">X<"));
t("contact form validates", (await j("/api/forms/contact", { name: "" })).s === 422);
t("honeypot rejects", (await j("/api/forms/contact", { name: "a", email: "a@b.com", subject: "s", inquiryType: "General Inquiry", message: "m", website_hp: "spam" })).s === 400);
t("contact ok", (await j("/api/forms/contact", { name: "a", email: "a@b.com", subject: "s", inquiryType: "General Inquiry", message: "m" })).s === 200);
t("newsletter ok", (await j("/api/forms/newsletter", { email: "n@b.com", consent: true })).s === 200);
t("CSRF: foreign origin blocked", (await fetch(B + "/api/admin/r/products", { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://evil.com", ...A }, body: "{}" })).status === 403);

// uploads
const png = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a4d10000000049454e44ae426082", "hex");
const fd = new FormData(); fd.append("file", new Blob([png], { type: "image/png" }), "a.png"); fd.append("folder", "products");
const up = await fetch(B + "/api/upload", { method: "POST", body: fd, headers: { ...A, Origin: B } }).then((r) => r.json());
t("admin upload", up.success && up.url?.startsWith("/api/uploads/products/"), JSON.stringify(up));
const img = await fetch(B + up.url); t("upload served w/ immutable cache", img.status === 200 && img.headers.get("cache-control")?.includes("immutable") && img.headers.get("content-type") === "image/png");
const fd2 = new FormData(); fd2.append("file", new Blob([Buffer.from("not an image")], { type: "image/png" }), "x.png"); fd2.append("folder", "products");
t("fake image rejected", (await fetch(B + "/api/upload", { method: "POST", body: fd2, headers: { ...A, Origin: B } })).status === 400);
const fd3 = new FormData(); fd3.append("file", new Blob([png], { type: "image/png" }), "a.png"); fd3.append("folder", "products");
t("upload without auth 401", (await fetch(B + "/api/upload", { method: "POST", body: fd3 })).status === 401);
t("path traversal rejected", (await fetch(B + "/api/uploads/products/..%2F..%2Fetc")).status === 404);
console.log(`\n${pass} passed, ${fail} failed`);
