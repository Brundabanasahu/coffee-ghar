/** All money is integer minor units: 100 paise = ₹1. (Fields are named *Cents for historical reasons.) */
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const fmt = (paise: number) => inr.format(paise / 100);

export const SHIPPING_FLAT_CENTS = 4900; // ₹49 flat shipping
export const FREE_SHIPPING_OVER_CENTS = 99900; // free at ₹999 and above
