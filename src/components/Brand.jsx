import { Image } from "@/components/ui/image";
import { APP_NAME, LOGO_URL } from "@/lib/brand";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: "h-9 w-9",
  md: "h-12 w-12",
  lg: "h-16 w-16",
  xl: "h-24 w-24",
};

export default function Brand({ size = "md", showText = true, className }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="relative shrink-0">
        <div className="absolute inset-0 rounded-full bg-primary/30 blur-lg" aria-hidden="true" />
        <Image
          src={LOGO_URL}
          alt={`${APP_NAME} logo`}
          className={cn("relative rounded-full ring-1 ring-primary/40", SIZES[size] || SIZES.md)}
        />
      </div>
      {showText && (
        <div className="leading-none">
          <p className="font-heading text-sm font-extrabold uppercase tracking-[0.18em] text-foreground">
            High Tech
          </p>
          <p className="mt-1 font-mono text-[11px] font-semibold uppercase tracking-[0.42em] text-primary">
            Esports
          </p>
        </div>
      )}
    </div>
  );
}