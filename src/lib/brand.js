export const APP_NAME = "High Tech Esports";

export const LOGO_URL =
  "https://base44.app/api/apps/6b312f1050fe194e4d1e67ae/files/mp/public/6b312f1050fe194e4d1e67ae/b7fa99911243051531de61059851fe79_high-tech-esports-logo.jpg";

export const HERO_IMAGE = "";

export const PAYMENT_QR_URL =
  "https://base44.app/api/apps/6b312f1050fe194e4d1e67ae/files/mp/public/6b312f1050fe194e4d1e67ae/807bf2c4df7ab77c04a30df0085b3293_payment-qr.jpg";

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(value) {
  const amount = Number(value || 0);
  return inr.format(amount);
}

export function formatSlotDate(value) {
  if (!value) return "TBA";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "TBA";
  return `${date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  })} IST`;
}

export function initials(name) {
  return (name || "P")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}