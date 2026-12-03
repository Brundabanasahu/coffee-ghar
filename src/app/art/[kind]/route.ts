// Generated product illustrations: brand-consistent, offline, no copyrighted photos.
const shapes: Record<string, (c: string, d: string) => string> = {
  beans: (c, d) => `<path d="M290 150h220l30 70v300a30 30 0 0 1-30 30H290a30 30 0 0 1-30-30V220z" fill="${c}"/><path d="M290 150h220l30 70H260z" fill="${d}"/><rect x="300" y="300" width="200" height="130" rx="14" fill="#fff" opacity=".9"/><ellipse cx="400" cy="365" rx="26" ry="38" fill="${d}" transform="rotate(25 400 365)"/><path d="M392 335q12 30 16 60" stroke="#fff" stroke-width="5" fill="none"/>`,
  dripper: (c, d) => `<path d="M230 260h340l-70 190H300z" fill="${c}"/><rect x="215" y="240" width="370" height="30" rx="12" fill="${d}"/><rect x="330" y="450" width="140" height="22" rx="8" fill="${d}"/><path d="M300 520h200l-18 80a20 20 0 0 1-20 16H338a20 20 0 0 1-20-16z" fill="#fff" opacity=".85"/><path d="M500 540h40a30 30 0 0 1 0 60h-34" stroke="#fff" stroke-width="12" fill="none" opacity=".85"/>`,
  press: (c, d) => `<rect x="290" y="190" width="220" height="400" rx="22" fill="#fff" opacity=".85"/><rect x="290" y="330" width="220" height="260" rx="22" fill="${c}"/><rect x="280" y="170" width="240" height="30" rx="12" fill="${d}"/><rect x="392" y="90" width="16" height="90" rx="6" fill="${d}"/><circle cx="400" cy="84" r="26" fill="${d}"/><path d="M510 250h46a30 30 0 0 1 0 110h-46" stroke="${d}" stroke-width="14" fill="none"/>`,
  grinder: (c, d) => `<rect x="320" y="150" width="160" height="60" rx="12" fill="${d}"/><path d="M335 210h130l20 300H315z" fill="${c}"/><rect x="300" y="510" width="200" height="90" rx="16" fill="${d}"/><rect x="480" y="130" width="90" height="16" rx="8" fill="${d}"/><circle cx="578" cy="138" r="20" fill="${c}"/>`,
  kettle: (c, d) => `<path d="M270 330a130 130 0 0 1 260 0v220a40 40 0 0 1-40 40H310a40 40 0 0 1-40-40z" fill="${c}"/><path d="M530 360c70-20 100 20 70 80" stroke="${d}" stroke-width="14" fill="none"/><path d="M270 400C200 360 170 320 150 250" stroke="${d}" stroke-width="22" fill="none" stroke-linecap="round"/><rect x="350" y="190" width="100" height="34" rx="14" fill="${d}"/><circle cx="400" cy="180" r="16" fill="${d}"/>`,
  scale: (c, d) => `<rect x="200" y="360" width="400" height="190" rx="32" fill="${c}"/><rect x="230" y="330" width="340" height="40" rx="18" fill="${d}"/><rect x="330" y="410" width="140" height="66" rx="10" fill="#1c1411"/><text x="400" y="460" font-size="42" fill="#7ee08a" text-anchor="middle" font-family="monospace">18.0g</text>`,
  mug: (c, d) => `<path d="M260 260h250l-18 290a40 40 0 0 1-40 38H318a40 40 0 0 1-40-38z" fill="${c}"/><path d="M510 300h40a50 50 0 0 1 0 140h-52" stroke="${d}" stroke-width="22" fill="none"/><ellipse cx="385" cy="262" rx="125" ry="22" fill="${d}"/><path d="M345 200c-20-30 20-40 0-70M405 200c-20-30 20-40 0-70" stroke="${d}" stroke-width="10" fill="none" stroke-linecap="round" opacity=".5"/>`,
  filters: (c, d) => `<path d="M240 300l160-90 160 90v230l-160 70-160-70z" fill="${c}"/><path d="M240 300l160 70 160-70" stroke="${d}" stroke-width="10" fill="none"/><path d="M400 370v230" stroke="${d}" stroke-width="10"/><circle cx="400" cy="460" r="34" fill="#fff" opacity=".85"/>`,
  brush: (c, d) => `<rect x="380" y="150" width="40" height="300" rx="20" fill="${d}" transform="rotate(25 400 300)"/><path d="M300 470l120-50 90 220z" fill="${c}" transform="translate(-30 -60)"/><path d="M290 480l80 20M310 520l70 18M340 560l56 14" stroke="${d}" stroke-width="8" stroke-linecap="round"/>`,
};

export async function GET(req: Request, ctx: { params: Promise<{ kind: string }> }) {
  const { kind } = await ctx.params;
  const hue = Math.max(0, Math.min(360, Number(new URL(req.url).searchParams.get("hue") ?? 25) || 25));
  const draw = shapes[kind] ?? shapes.mug;
  const main = `hsl(${hue} 55% 46%)`;
  const dark = `hsl(${hue} 45% 26%)`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 60% 93%)"/><stop offset="1" stop-color="hsl(${(hue + 20) % 360} 45% 82%)"/></linearGradient></defs><rect width="800" height="800" fill="url(#g)"/><ellipse cx="400" cy="650" rx="230" ry="26" fill="#000" opacity=".12"/>${draw(main, dark)}</svg>`;
  return new Response(svg, {
    headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=31536000, immutable" },
  });
}
