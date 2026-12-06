/** Ordered hook sizes, smallest to largest. */
export const HOOK_SIZES = ["#4", "#2", "#1", "1/0", "2/0", "3/0", "4/0", "5/0", "6/0", "7/0"] as const;
export type HookSize = (typeof HOOK_SIZES)[number];

/** 6/0 and 7/0 stay disabled until client confirms stock & cost. */
export const LOCKED_HOOK_SIZES: string[] = ["6/0", "7/0"];

export function sizeRange(from: HookSize, to: HookSize): string[] {
  const a = HOOK_SIZES.indexOf(from), b = HOOK_SIZES.indexOf(to);
  return HOOK_SIZES.slice(a, b + 1) as unknown as string[];
}

export const WEIGHTS = [
  { key: "1-8", label: "1/8 oz", ounces: 0.125 },
  { key: "3-16", label: "3/16 oz", ounces: 0.1875 },
  { key: "1-4", label: "1/4 oz", ounces: 0.25 },
  { key: "5-16", label: "5/16 oz", ounces: 0.3125 },
  { key: "3-8", label: "3/8 oz", ounces: 0.375 },
  { key: "7-16", label: "7/16 oz", ounces: 0.4375 },
  { key: "1-2", label: "1/2 oz", ounces: 0.5 },
  { key: "5-8", label: "5/8 oz", ounces: 0.625 },
  { key: "3-4", label: "3/4 oz", ounces: 0.75 },
  { key: "1", label: "1 oz", ounces: 1 },
  { key: "1-1-4", label: "1¼ oz", ounces: 1.25 },
];

/** Default compatibility chart (Football Swing Jigs only). */
export const DEFAULT_COMPAT: Record<string, string[]> = {
  "1-8": sizeRange("#4", "4/0"),
  "3-16": sizeRange("#1", "4/0"),
  "1-4": sizeRange("#1", "4/0"),
  "5-16": sizeRange("1/0", "5/0"),
  "3-8": sizeRange("1/0", "5/0"),
  "7-16": sizeRange("1/0", "5/0"),
  "1-2": sizeRange("2/0", "7/0"),
  "5-8": sizeRange("2/0", "7/0"),
  "3-4": sizeRange("2/0", "7/0"),
  "1": sizeRange("3/0", "7/0"),
  "1-1-4": sizeRange("3/0", "7/0"),
};

/** Draft prices (cents) — Swing Jig stock-color 3-packs. Unpublished until approved. */
export const DRAFT_SWING_PRICES: Record<string, number> = {
  "1-8": 649, "3-16": 649, "1-4": 699, "5-16": 749, "3-8": 799, "7-16": 849,
  "1-2": 899, "5-8": 899, "3-4": 899, "1": 1099, "1-1-4": 1249,
};

export const ORDER_STATUSES = [
  ["pending_payment", "Pending Payment"], ["paid", "Paid"], ["processing", "Processing"],
  ["in_production", "In Production"], ["ready_to_ship", "Ready to Ship"], ["shipped", "Shipped"],
  ["delivered", "Delivered"], ["cancelled", "Cancelled"], ["refunded", "Refunded"],
] as const;
