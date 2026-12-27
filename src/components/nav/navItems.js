import { BarChart3, Home, Shield, Trophy, User, Users } from "lucide-react";

export const MAIN_NAV = [
  { label: "Home", to: "/", icon: Home },
  { label: "Tournaments", to: "/tournaments", icon: Trophy },
  { label: "Leaderboards", to: "/leaderboards", icon: BarChart3 },
  { label: "Teams", to: "/teams", icon: Users },
  { label: "Profile", to: "/profile", icon: User },
];

export const BOTTOM_NAV = [
  { label: "Home", to: "/", icon: Home },
  { label: "Tournaments", to: "/tournaments", icon: Trophy },
  { label: "Profile", to: "/profile", icon: User },
];

export const ADMIN_NAV = { label: "Admin Panel", to: "/admin", icon: Shield };

export function isActivePath(pathname, to) {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}