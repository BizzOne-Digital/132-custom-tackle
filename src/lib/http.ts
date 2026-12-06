import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok(data: unknown = {}, init?: number) {
  return NextResponse.json({ success: true, ...((data as object) ?? {}) }, { status: init ?? 200 });
}
export function fail(message: string, status = 400, extra?: object) {
  return NextResponse.json({ success: false, error: message, ...extra }, { status });
}
export function handleError(e: unknown) {
  if (e instanceof ZodError) return fail("Please check the highlighted fields.", 422, { issues: e.flatten().fieldErrors });
  if (e instanceof HttpError) return fail(e.message, e.status);
  console.error(e);
  return fail("Something went wrong. Please try again.", 500);
}
export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}
