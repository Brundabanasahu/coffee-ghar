import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";
import { PHOTOS } from "./photos";

const db = new PrismaClient();

// Demo credentials (safe, fictional). Documented in README.
export const DEMO = {
  admin: { email: "admin@brewhaus.test", password: "Admin#12345", name: "Ava Admin" },
  customer: { email: "customer@brewhaus.test", password: "Demo#12345", name: "Sam Customer" },
};

const categories = [
  { slug: "coffee-beans", name: "Coffee Beans", blurb: "Small-batch roasts, shipped within days of roasting." },
  { slug: "brewers", name: "Brewers", blurb: "Pour-over, immersion and espresso, built to last." },
  { slug: "grinders", name: "Grinders", blurb: "Consistent grind is half the cup." },
  { slug: "kettles-scales", name: "Kettles & Scales", blurb: "Control temperature, flow and ratio." },
  { slug: "mugs-accessories", name: "Mugs & Accessories", blurb: "The finishing touches for your daily ritual." },
];

type P = [slug: string, name: string, cat: string, kind: string, hue: number, cents: number, stock: number, desc: string, extra?: { compare?: number; featured?: boolean }];

const products: P[] = [
  // Coffee beans
  ["ethiopia-guji-250", "Ethiopia Guji Natural 250g", "coffee-beans", "beans", 18, 1800, 60, "Blueberry jam, jasmine and a honeyed finish. Light roast, best as pour-over.", { featured: true }],
  ["colombia-huila-250", "Colombia Huila Washed 250g", "coffee-beans", "beans", 28, 1600, 80, "Red apple, panela and milk chocolate. A balanced everyday roast."],
  ["kenya-aa-250", "Kenya AA Kiambu 250g", "coffee-beans", "beans", 350, 1900, 45, "Blackcurrant, grapefruit and a juicy, syrupy body.", { featured: true }],
  ["brazil-santos-1kg", "Brazil Santos Medium 1kg", "coffee-beans", "beans", 30, 4200, 40, "Hazelnut, caramel and cocoa. Built for espresso and milk drinks."],
  ["sumatra-mandheling-250", "Sumatra Mandheling 250g", "coffee-beans", "beans", 100, 1700, 55, "Earthy, cedar and dark chocolate with low acidity."],
  ["guatemala-antigua-250", "Guatemala Antigua 250g", "coffee-beans", "beans", 20, 1750, 50, "Toffee, orange peel and a gentle spice."],
  ["house-espresso-500", "House Espresso Blend 500g", "coffee-beans", "beans", 25, 2400, 90, "Our signature blend: dark cherry, brown sugar and toasted almond.", { featured: true }],
  ["decaf-colombia-250", "Decaf Colombia Sugarcane 250g", "coffee-beans", "beans", 40, 1700, 35, "Sugarcane-process decaf with caramel sweetness and no compromise."],
  ["cold-brew-blend-500", "Cold Brew Blend 500g", "coffee-beans", "beans", 15, 2100, 70, "Coarse-ground friendly blend that stays smooth and low-acid when cold."],
  // Brewers
  ["ceramic-dripper-02", "Ceramic Dripper 02", "brewers", "dripper", 200, 3400, 30, "Spiral ribs and a single large outlet for a clean, sweet cup.", { featured: true }],
  ["glass-dripper-01", "Glass Dripper 01", "brewers", "dripper", 190, 2800, 25, "Heat-resistant borosilicate with a steady, even extraction."],
  ["french-press-1l", "French Press 1L", "brewers", "press", 210, 3900, 28, "Double-wall steel body keeps coffee hot for an hour.", { compare: 4900 }],
  ["aeropress-go", "Travel Press Go", "brewers", "press", 215, 3200, 22, "Brew a rich cup anywhere. Packs into its own mug."],
  ["moka-pot-6cup", "Moka Pot 6-Cup", "brewers", "kettle", 12, 3600, 18, "Classic stovetop espresso in polished aluminium."],
  ["espresso-lever-mini", "Lever Espresso Mini", "brewers", "press", 5, 18900, 6, "Manual lever espresso with pressure you control. Limited stock.", { featured: true }],
  ["cold-brew-pitcher", "Cold Brew Pitcher 1.5L", "brewers", "press", 195, 2900, 33, "Fine-mesh filter and an airtight lid. Steep overnight."],
  ["siphon-brewer", "Siphon Brewer 3-Cup", "brewers", "dripper", 220, 8900, 9, "Theatrical vacuum brewing with a remarkably clean cup."],
  // Grinders
  ["hand-grinder-steel", "Hand Grinder, Steel Burr", "grinders", "grinder", 35, 7900, 24, "Stainless conical burrs with 40 click settings.", { featured: true }],
  ["hand-grinder-lite", "Hand Grinder Lite", "grinders", "grinder", 38, 4900, 40, "Compact travel grinder with a ceramic burr."],
  ["electric-burr-grinder", "Electric Burr Grinder", "grinders", "grinder", 32, 12900, 14, "Flat 54mm burrs, 31 steps and a quiet motor.", { compare: 14900 }],
  ["espresso-grinder-pro", "Espresso Grinder Pro", "grinders", "grinder", 8, 24900, 5, "Stepless micro-adjustment and single-dose hopper."],
  ["grinder-brush", "Grinder Cleaning Brush", "grinders", "brush", 33, 800, 150, "Walnut handle and soft bristles. Keeps burrs fresh."],
  // Kettles & scales
  ["gooseneck-kettle-1l", "Gooseneck Kettle 1L", "kettles-scales", "kettle", 205, 6900, 26, "Precise pour spout with a hold-temperature mode.", { featured: true }],
  ["gooseneck-stovetop", "Stovetop Gooseneck 0.9L", "kettles-scales", "kettle", 208, 3900, 31, "Brushed steel with a built-in thermometer."],
  ["coffee-scale-timer", "Coffee Scale with Timer", "kettles-scales", "scale", 120, 4900, 37, "0.1g precision, flow-rate display and auto-timer."],
  ["pocket-scale", "Pocket Scale 0.1g", "kettles-scales", "scale", 125, 1900, 60, "Slim and portable for travel brewing."],
  ["thermometer-clip", "Clip-on Thermometer", "kettles-scales", "scale", 130, 1200, 80, "Read the water temperature at a glance."],
  // Mugs & accessories
  ["stoneware-mug-350", "Stoneware Mug 350ml", "mugs-accessories", "mug", 22, 1800, 100, "Hand-glazed speckled stoneware. Dishwasher safe.", { featured: true }],
  ["double-wall-glass-2", "Double-Wall Glass Set of 2", "mugs-accessories", "mug", 185, 2400, 45, "Floating-coffee look, cool to the touch."],
  ["travel-tumbler-450", "Travel Tumbler 450ml", "mugs-accessories", "mug", 230, 2800, 65, "Leak-proof and keeps drinks hot for 6 hours."],
  ["paper-filters-100", "Paper Filters 02, 100ct", "mugs-accessories", "filters", 45, 700, 200, "Bleached-free filters that fit 02 drippers."],
  ["paper-filters-cone-200", "Cone Filters, 200ct", "mugs-accessories", "filters", 48, 1100, 180, "Natural brown cone filters, no paper taste after a rinse."],
  ["knock-box", "Knock Box, Walnut", "mugs-accessories", "brush", 27, 3600, 20, "Solid walnut with a shock-absorbing bar."],
  ["tamper-58", "Tamper 58mm", "mugs-accessories", "brush", 29, 3200, 26, "Balanced weight and a flat stainless base."],
  ["coffee-canister", "Airtight Coffee Canister", "mugs-accessories", "mug", 24, 2600, 52, "One-way valve keeps beans fresh for weeks."],
  ["gift-set-starter", "Starter Brew Gift Set", "mugs-accessories", "mug", 10, 5900, 3, "Dripper, filters, mug and a bag of house blend, boxed.", { compare: 7200 }],
  ["limited-reserve-geisha", "Reserve Geisha Lot 100g", "coffee-beans", "beans", 330, 6500, 1, "Only one bag left of this micro-lot. Floral, tea-like and rare.", { featured: true }],
  ["discontinued-mug", "Retired Glaze Mug (sold out)", "mugs-accessories", "mug", 0, 1600, 0, "Last season's glaze. Sold out, kept to show the empty state."],
];

const coupons = [
  { code: "WELCOME10", description: "10% off your order", type: "PERCENT" as const, value: 10, minSubtotalCents: 0, maxUses: null, perUserLimit: 1, expiresAt: null },
  { code: "BREW5", description: "$5 off orders over $30", type: "FIXED" as const, value: 500, minSubtotalCents: 3000, maxUses: 500, perUserLimit: 3, expiresAt: null },
  { code: "SUMMER25", description: "25% off, limited run", type: "PERCENT" as const, value: 25, minSubtotalCents: 8000, maxUses: 100, perUserLimit: 1, expiresAt: new Date("2030-01-01") },
  { code: "EXPIRED20", description: "Expired promo (for testing)", type: "PERCENT" as const, value: 20, minSubtotalCents: 0, maxUses: null, perUserLimit: 1, expiresAt: new Date("2024-01-01") },
];

async function main() {
  for (const c of categories) {
    await db.category.upsert({ where: { slug: c.slug }, update: c, create: c });
  }
  const cats = new Map((await db.category.findMany()).map((c) => [c.slug, c.id]));

  for (const [slug, name, cat, kind, hue, priceCents, stock, description, extra] of products) {
    const data = {
      slug,
      name,
      description,
      categoryId: cats.get(cat)!,
      imageUrl: PHOTOS[slug] ?? `/art/${kind}?hue=${hue}`,
      priceCents,
      compareAtCents: extra?.compare ?? null,
      stock,
      featured: extra?.featured ?? false,
      active: true,
    };
    await db.product.upsert({ where: { slug }, update: data, create: data });
  }

  for (const c of coupons) {
    await db.coupon.upsert({ where: { code: c.code }, update: c, create: c });
  }

  for (const u of [
    { ...DEMO.admin, role: "ADMIN" as const },
    { ...DEMO.customer, role: "CUSTOMER" as const },
  ]) {
    const passwordHash = await argon2.hash(u.password);
    await db.user.upsert({
      where: { email: u.email },
      update: { name: u.name, role: u.role, passwordHash },
      create: { email: u.email, name: u.name, role: u.role, passwordHash },
    });
  }
  console.log(`Seeded ${categories.length} categories, ${products.length} products, ${coupons.length} coupons, 2 users`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
