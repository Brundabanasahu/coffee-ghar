import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";
import { PHOTOS } from "./photos";

const db = new PrismaClient();

// Demo credentials (safe, fictional). Documented in README.
export const DEMO = {
  admin: { email: "admin@coffeeghar.test", password: "Admin#12345", name: "Ananya Admin" },
  customer: { email: "customer@coffeeghar.test", password: "Demo#12345", name: "Rohan Customer" },
};

const categories = [
  { slug: "coffee-beans", name: "Coffee & Beans", blurb: "Single-estate Indian coffee and classic filter blends, roasted to order." },
  { slug: "brewers", name: "Brewers", blurb: "Pour-over, French press, moka and traditional filter kits." },
  { slug: "grinders", name: "Grinders", blurb: "A consistent grind is half the cup." },
  { slug: "kettles-scales", name: "Kettles & Scales", blurb: "Control temperature, flow and ratio." },
  { slug: "mugs-accessories", name: "Cups & Accessories", blurb: "Davara sets, mugs, filters and barista tools." },
];

// Prices are in RUPEES here and stored as paise (x100). Stock is units on hand.
type P = [slug: string, name: string, cat: string, kind: string, hue: number, rupees: number, stock: number, desc: string, extra?: { compare?: number; featured?: boolean }];

const products: P[] = [
  // Coffee & beans
  ["chikmagalur-estate-250", "Chikmagalur Estate Washed 250g", "coffee-beans", "beans", 18, 649, 60, "Grown under shade in Karnataka's birthplace of Indian coffee. Jaggery, orange peel and a clean, sweet finish. Medium roast, great as pour-over.", { featured: true }],
  ["coorg-peaberry-250", "Coorg Peaberry 250g", "coffee-beans", "beans", 28, 599, 80, "Rare round peaberry beans from Kodagu. Brown sugar, cocoa and a bright, juicy body."],
  ["araku-valley-250", "Araku Valley Natural 250g", "coffee-beans", "beans", 350, 699, 45, "Tribal-grown Arabica from the Eastern Ghats of Andhra Pradesh. Ripe berries, dark chocolate and a syrupy cup.", { featured: true }],
  ["monsooned-malabar-1kg", "Monsooned Malabar 1kg", "coffee-beans", "beans", 30, 2199, 40, "India's iconic monsooned coffee: low acidity, earthy, nutty and bold. A favourite for espresso and milk coffee."],
  ["baba-budangiri-250", "Baba Budangiri Medium 250g", "coffee-beans", "beans", 100, 629, 55, "From the hills where coffee first came to India. Cedar, spice and caramel with a mellow finish."],
  ["nilgiri-estate-250", "Nilgiri Estate 250g", "coffee-beans", "beans", 20, 579, 50, "High-altitude beans from the Blue Mountains of Tamil Nadu. Soft florals, toffee and a gentle spice."],
  ["house-espresso-500", "Coffee Ghar House Espresso Blend 500g", "coffee-beans", "beans", 25, 1099, 90, "Our signature blend of Indian Arabica and Robusta: dark cherry, brown sugar and thick crema.", { featured: true }],
  ["decaf-coorg-250", "Decaf Coorg Swiss-Water 250g", "coffee-beans", "beans", 40, 749, 35, "Chemical-free decaf with caramel sweetness and no compromise on flavour."],
  ["cold-brew-blend-500", "Cold Brew Blend 500g", "coffee-beans", "beans", 15, 949, 70, "A coarse-grind friendly blend that stays smooth and low-acid when steeped cold."],
  ["south-indian-filter-coffee-500", "South Indian Filter Coffee Powder 500g", "coffee-beans", "beans", 22, 449, 120, "The classic 80:20 coffee-chicory blend for a strong, frothy kaapi. Freshly ground for your decoction filter.", { featured: true }],
  ["limited-reserve-geisha", "Reserve Geisha Lot 100g", "coffee-beans", "beans", 330, 2999, 1, "Only one bag left of this micro-lot. Floral, tea-like and rare."],
  // Brewers
  ["ceramic-dripper-02", "Ceramic Dripper 02", "brewers", "dripper", 200, 2499, 30, "Spiral ribs and a single large outlet for a clean, sweet cup.", { featured: true }],
  ["glass-dripper-01", "Glass Dripper 01", "brewers", "dripper", 190, 1999, 25, "Heat-resistant borosilicate with a steady, even extraction."],
  ["french-press-1l", "French Press 1L", "brewers", "press", 210, 2999, 28, "Double-wall steel body keeps coffee hot for an hour.", { compare: 3799 }],
  ["aeropress-go", "Travel Press Go", "brewers", "press", 215, 2499, 22, "Brew a rich cup anywhere. Packs into its own mug."],
  ["moka-pot-6cup", "Moka Pot 6-Cup", "brewers", "kettle", 12, 1799, 18, "Classic stovetop espresso in polished aluminium. Works on gas and induction base."],
  ["brass-filter-coffee-maker", "Traditional Brass Filter Coffee Maker", "brewers", "dripper", 38, 1599, 40, "The authentic South Indian drip filter in brass. Slow decoction, thick froth, real kaapi.", { featured: true }],
  ["espresso-lever-mini", "Lever Espresso Mini", "brewers", "press", 5, 14999, 6, "Manual lever espresso with pressure you control. Limited stock."],
  ["cold-brew-pitcher", "Cold Brew Pitcher 1.5L", "brewers", "press", 195, 1499, 33, "Fine-mesh filter and an airtight lid. Steep overnight."],
  ["siphon-brewer", "Siphon Brewer 3-Cup", "brewers", "dripper", 220, 6999, 9, "Theatrical vacuum brewing with a remarkably clean cup."],
  // Grinders
  ["hand-grinder-steel", "Hand Grinder, Steel Burr", "grinders", "grinder", 35, 5999, 24, "Stainless conical burrs with 40 click settings.", { featured: true }],
  ["hand-grinder-lite", "Hand Grinder Lite", "grinders", "grinder", 38, 3499, 40, "Compact travel grinder with a ceramic burr."],
  ["electric-burr-grinder", "Electric Burr Grinder", "grinders", "grinder", 32, 9999, 14, "Flat 54mm burrs, 31 steps and a quiet motor.", { compare: 11999 }],
  ["espresso-grinder-pro", "Espresso Grinder Pro", "grinders", "grinder", 8, 19999, 5, "Stepless micro-adjustment and single-dose hopper."],
  ["grinder-brush", "Grinder Cleaning Brush", "grinders", "brush", 33, 299, 150, "Walnut handle and soft bristles. Keeps burrs fresh."],
  // Kettles & scales
  ["gooseneck-kettle-1l", "Gooseneck Kettle 1L", "kettles-scales", "kettle", 205, 4999, 26, "Precise pour spout with a hold-temperature mode.", { featured: true }],
  ["gooseneck-stovetop", "Stovetop Gooseneck 0.9L", "kettles-scales", "kettle", 208, 2799, 31, "Brushed steel with a built-in thermometer."],
  ["coffee-scale-timer", "Coffee Scale with Timer", "kettles-scales", "scale", 120, 2999, 37, "0.1g precision, flow-rate display and auto-timer."],
  ["pocket-scale", "Pocket Scale 0.1g", "kettles-scales", "scale", 125, 999, 60, "Slim and portable for travel brewing."],
  ["thermometer-clip", "Clip-on Thermometer", "kettles-scales", "scale", 130, 699, 80, "Read the water temperature at a glance."],
  // Cups & accessories
  ["steel-davara-tumbler-set", "Steel Davara Tumbler Set", "mugs-accessories", "mug", 210, 899, 85, "Stainless-steel davara and tumbler, the way filter coffee is meant to be served and cooled.", { featured: true }],
  ["stoneware-mug-350", "Stoneware Mug 350ml", "mugs-accessories", "mug", 22, 499, 100, "Hand-glazed speckled stoneware. Dishwasher safe."],
  ["double-wall-glass-2", "Double-Wall Glass Set of 2", "mugs-accessories", "mug", 185, 899, 45, "Floating-coffee look, cool to the touch."],
  ["travel-tumbler-450", "Travel Tumbler 450ml", "mugs-accessories", "mug", 230, 1299, 65, "Leak-proof and keeps drinks hot for 6 hours."],
  ["paper-filters-100", "Paper Filters 02, 100ct", "mugs-accessories", "filters", 45, 249, 200, "Unbleached filters that fit 02 drippers."],
  ["paper-filters-cone-200", "Cone Filters, 200ct", "mugs-accessories", "filters", 48, 399, 180, "Natural brown cone filters, no paper taste after a rinse."],
  ["knock-box", "Knock Box, Walnut", "mugs-accessories", "brush", 27, 1799, 20, "Solid walnut with a shock-absorbing bar."],
  ["tamper-58", "Tamper 58mm", "mugs-accessories", "brush", 29, 1499, 26, "Balanced weight and a flat stainless base."],
  ["coffee-canister", "Airtight Coffee Canister", "mugs-accessories", "mug", 24, 899, 52, "One-way valve keeps beans fresh for weeks, even in humid weather."],
  ["gift-set-starter", "Starter Brew Gift Set", "mugs-accessories", "mug", 10, 2499, 3, "Dripper, filters, mug and a bag of house blend, gift boxed.", { compare: 2999 }],
  ["discontinued-mug", "Retired Glaze Mug (sold out)", "mugs-accessories", "mug", 0, 399, 0, "Last season's glaze. Sold out, kept to show the empty state."],
];

const coupons = [
  { code: "WELCOME10", description: "10% off your order", type: "PERCENT" as const, value: 10, minSubtotalCents: 0, maxUses: null, perUserLimit: 1, expiresAt: null },
  { code: "GHAR100", description: "₹100 off orders over ₹1,000", type: "FIXED" as const, value: 10000, minSubtotalCents: 100000, maxUses: 500, perUserLimit: 3, expiresAt: null },
  { code: "FESTIVE25", description: "25% off, festive limited run", type: "PERCENT" as const, value: 25, minSubtotalCents: 400000, maxUses: 100, perUserLimit: 1, expiresAt: new Date("2030-01-01") },
  { code: "EXPIRED20", description: "Expired promo (for testing)", type: "PERCENT" as const, value: 20, minSubtotalCents: 0, maxUses: null, perUserLimit: 1, expiresAt: new Date("2024-01-01") },
];

async function main() {
  for (const c of categories) {
    await db.category.upsert({ where: { slug: c.slug }, update: c, create: c });
  }
  const cats = new Map((await db.category.findMany()).map((c) => [c.slug, c.id]));

  for (const [slug, name, cat, kind, hue, rupees, stock, description, extra] of products) {
    const data = {
      slug,
      name,
      description,
      categoryId: cats.get(cat)!,
      imageUrl: PHOTOS[slug] ?? `/art/${kind}?hue=${hue}`,
      priceCents: rupees * 100,
      compareAtCents: extra?.compare ? extra.compare * 100 : null,
      stock,
      featured: extra?.featured ?? false,
      active: true,
    };
    await db.product.upsert({ where: { slug }, update: data, create: data });
  }

  // Retire products from earlier catalogue versions: delete if never ordered, otherwise just hide.
  const keep = products.map((p) => p[0]);
  await db.product.deleteMany({ where: { slug: { notIn: keep }, orderItems: { none: {} } } });
  await db.product.updateMany({ where: { slug: { notIn: keep } }, data: { active: false, featured: false } });

  const couponCodes = coupons.map((c) => c.code);
  for (const c of coupons) {
    await db.coupon.upsert({ where: { code: c.code }, update: c, create: c });
  }
  await db.coupon.deleteMany({ where: { code: { notIn: couponCodes }, redemptions: { none: {} } } });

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
  // Remove the old demo accounts from the previous brand name if they have no orders.
  await db.user.deleteMany({ where: { email: { endsWith: "@brewhaus.test" }, orders: { none: {} } } });

  console.log(`Seeded ${categories.length} categories, ${products.length} products, ${coupons.length} coupons, 2 users`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
