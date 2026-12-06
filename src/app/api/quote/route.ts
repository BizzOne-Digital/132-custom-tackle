import { quoteSchema } from "@/lib/validation/schemas";
import { quoteCart, publicQuote } from "@/services/quote";
import { ok, handleError, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    await rateLimit(`quote:${clientIp(req)}`, 120, 60);
    const input = quoteSchema.parse(await req.json());
    return ok({ quote: publicQuote(await quoteCart(input)) });
  } catch (e) { return handleError(e); }
}
