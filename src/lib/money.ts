export const fmt = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

export const SHIPPING_FLAT_CENTS = 599;
export const FREE_SHIPPING_OVER_CENTS = 6000;
