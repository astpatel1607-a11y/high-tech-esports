import { cn } from "@/lib/utils";

export default function Panel({ className, children, glow = false, as: Tag = "div" }) {
  return (
    <Tag className={cn("glass-panel rounded-2xl", glow && "neon-ring", className)}>{children}</Tag>
  );
}