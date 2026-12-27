import { Image } from "@/components/ui/image";
import { APP_NAME, LOGO_URL } from "@/lib/brand";

// Full-screen branded shell shared by every auth page.
export function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10 text-foreground">
      <div className="pointer-events-none absolute inset-0 tech-grid opacity-40" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-48 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-primary/20 blur-[130px]" aria-hidden="true" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-primary/35 blur-2xl" aria-hidden="true" />
            <Image
              src={LOGO_URL}
              alt={`${APP_NAME} logo`}
              className="relative h-28 w-28 rounded-full ring-1 ring-primary/40 sm:h-32 sm:w-32"
            />
          </div>
          <p className="mt-5 font-heading text-xs font-bold uppercase tracking-[0.45em] text-primary">
            High Tech Esports
          </p>
          <h1 className="mt-3 flex items-center gap-2 font-heading text-xl font-bold uppercase tracking-[0.14em] text-foreground">
            {Icon && <Icon className="h-5 w-5 text-primary" aria-hidden="true" />}
            {title}
          </h1>
          {subtitle && <p className="mt-2 max-w-sm text-sm text-muted-foreground">{subtitle}</p>}
        </div>

        <div className="glass-panel rounded-2xl p-6 sm:p-8">{children}</div>
        {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
      </div>
    </div>
  );
}