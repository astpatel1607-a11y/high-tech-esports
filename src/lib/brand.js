export const APP_NAME = "High Tech Esports";

export const LOGO_URL =
  "https://media.base44.com/images/public/user_6aad2f5e5c91d6d76a66c940/0ee372160eb5685a41bfb6719ab138a1_A54B5754-1A7A-4ECC-91D6-9EEDCC118271.png";

export const HERO_IMAGE = "";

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