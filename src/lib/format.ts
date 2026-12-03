/** Size parsed from a product name like "Coorg Peaberry 250g" or "Stoneware Mug 350ml". */
export function sizeOf(name: string): { label: string; grams: number | null } | null {
  const m = name.match(/(\d+(?:\.\d+)?)\s?(kg|g|ml|l)\b\s*$/i);
  if (!m) return null;
  const n = Number(m[1]);
  const u = m[2].toLowerCase();
  const label = `${m[1]} ${u}`;
  if (u === "g") return { label, grams: n };
  if (u === "kg") return { label, grams: n * 1000 };
  return { label, grams: null };
}

/** Price per 100 g in paise, for weight-sized products only. */
export function per100g(name: string, priceCents: number): number | null {
  const s = sizeOf(name);
  return s?.grams && s.grams >= 100 ? Math.round((priceCents / s.grams) * 100) : null;
}

const STATES: [number, number, string][] = [
  [11, 11, "Delhi"], [12, 13, "Haryana"], [14, 16, "Punjab"], [17, 17, "Himachal Pradesh"], [18, 19, "Jammu and Kashmir"],
  [20, 28, "Uttar Pradesh"], [30, 34, "Rajasthan"], [36, 39, "Gujarat"], [40, 44, "Maharashtra"], [45, 48, "Madhya Pradesh"],
  [49, 49, "Chhattisgarh"], [50, 50, "Telangana"], [51, 53, "Andhra Pradesh"], [56, 59, "Karnataka"], [60, 64, "Tamil Nadu"],
  [67, 69, "Kerala"], [70, 74, "West Bengal"], [75, 77, "Odisha"], [78, 78, "Assam"], [79, 79, "North East"],
  [80, 82, "Bihar"], [83, 85, "Jharkhand"],
];

/** Best-effort state from a 6-digit PIN (first two digits). Null when unknown. */
export function stateFromPin(pin: string): string | null {
  if (!/^\d{6}$/.test(pin)) return null;
  const p = Number(pin.slice(0, 2));
  return STATES.find(([a, b]) => p >= a && p <= b)?.[2] ?? null;
}

/** Rough delivery window in days: metros fast, far regions slower. */
export function deliveryDays(pin: string): [number, number] | null {
  if (!/^\d{6}$/.test(pin)) return null;
  const p = Number(pin.slice(0, 2));
  if ([11, 40, 56, 60, 70, 50].includes(p)) return [2, 3];
  if ([18, 19, 78, 79, 17].includes(p)) return [6, 8];
  return [4, 6];
}

export function deliveryRange(pin: string, from = new Date()): string | null {
  const d = deliveryDays(pin);
  if (!d) return null;
  const f = (n: number) => new Date(from.getTime() + n * 86_400_000).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  return `${f(d[0])} to ${f(d[1])}`;
}
