/** All money is integer minor units: 100 paise = ₹1. (Fields are named *Cents for historical reasons.) */
const whole = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 0 });
const withPaise = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** ₹1,499 for whole rupees, ₹2,607.30 when there are paise (never ₹2,607.3). */
export const fmt = (paise: number) => (paise % 100 === 0 ? whole : withPaise).format(paise / 100);

export const SHIPPING_FLAT_CENTS = 4900; // ₹49 flat shipping
export const FREE_SHIPPING_OVER_CENTS = 99900; // free at ₹999 and above
