import { HOOK_SIZES, LOCKED_HOOK_SIZES } from "./constants";

export type BuilderVariant = {
  id: string; weightKey: string; hookModelKey: string; hookSize: string;
  packKey: string; priceCents: number; inStock: boolean;
};

/**
 * Pure availability resolver shared by client UI and server validation.
 * A combination is offered only if: compatible by rule AND enabled for the hook model
 * AND not locked AND an approved, in-stock variant exists. Never generates combos.
 */
export function availableSizes(opts: {
  weightKey: string; hookModelKey: string;
  compat: Record<string, string[]>; modelSizes: Record<string, string[]>;
  variants: BuilderVariant[]; unlocked?: string[];
}) {
  const compatible = new Set(opts.compat[opts.weightKey] ?? []);
  const enabled = new Set(opts.modelSizes[opts.hookModelKey] ?? []);
  const unlocked = new Set(opts.unlocked ?? []);
  return HOOK_SIZES.filter((s) => {
    if (!compatible.has(s) || !enabled.has(s)) return false;
    if (LOCKED_HOOK_SIZES.includes(s) && !unlocked.has(s)) return false;
    return opts.variants.some((v) => v.weightKey === opts.weightKey && v.hookModelKey === opts.hookModelKey && v.hookSize === s && v.inStock);
  });
}
