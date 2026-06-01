import { Sprout } from "lucide-react";
import { Link } from "react-router-dom";

const platformLinks = [
  { label: "Yield Prediction", href: "/yield-prediction" },
  { label: "Disease Detection", href: "/disease-detection" },
  { label: "Dashboard", href: "/dashboard" },
];

const companyLinks = [
  { label: "About", href: "/about" },
  { label: "Privacy Policy", href: "/about" },
  { label: "Platform Overview", href: "/" },
];

const Footer = () => (
  <footer className="relative overflow-hidden border-t border-border/40 pb-10 pt-14 md:pt-16">
    <div className="absolute inset-x-0 top-0 h-px gradient-accent opacity-80" />
    <div className="absolute left-[8%] top-10 h-64 w-64 rounded-full bg-primary/8 blur-[120px] pointer-events-none" />
    <div className="absolute right-[10%] bottom-0 h-72 w-72 rounded-full bg-accent/10 blur-[140px] pointer-events-none" />

    <div className="container relative z-10 mx-auto max-w-6xl px-4">
      <div className="glass-panel rounded-3xl p-5 md:p-6 lg:p-8">
        <div className="grid gap-6 md:gap-8 lg:grid-cols-[1.35fr_0.8fr_0.8fr]">
          <div>
            <div className="inline-flex items-center gap-3 rounded-full border border-primary/15 bg-primary/8 px-4 py-2 text-[11px] uppercase tracking-[0.28em] text-primary">
              <span className="flex h-8 w-8 items-center justify-center rounded-full gradient-hero text-primary-foreground shadow-card">
                <Sprout className="h-4 w-4" />
              </span>
              AgroVision AI
            </div>

            <h3 className="mt-6 max-w-xl font-display text-3xl font-black tracking-tight text-foreground md:text-4xl">
              Professional farm intelligence for teams that need faster, clearer decisions.
            </h3>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
              Predict yields, simulate outcomes, monitor signals, and present agricultural insights with a cleaner interface built for day-to-day operational use.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/35 dark:border-white/10 bg-card/70 px-4 py-4 shadow-card">
                <div className="font-display text-2xl font-black text-foreground">50+</div>
                <div className="mt-1 text-xs uppercase tracking-[0.22em] text-muted-foreground">Crop types</div>
              </div>
              <div className="rounded-2xl border border-white/35 dark:border-white/10 bg-card/70 px-4 py-4 shadow-card">
                <div className="font-display text-2xl font-black text-foreground">99%</div>
                <div className="mt-1 text-xs uppercase tracking-[0.22em] text-muted-foreground">Signal clarity</div>
              </div>
              <div className="rounded-2xl border border-white/35 dark:border-white/10 bg-card/70 px-4 py-4 shadow-card">
                <div className="font-display text-2xl font-black text-foreground">24/7</div>
                <div className="mt-1 text-xs uppercase tracking-[0.22em] text-muted-foreground">Access layer</div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-display text-lg font-bold text-foreground">Platform</h4>
            <div className="mt-5 flex flex-col gap-2.5">
              {platformLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  className="rounded-2xl border border-transparent px-4 py-3 text-sm font-medium text-muted-foreground transition-all hover:border-primary/15 hover:bg-card/65 hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-display text-lg font-bold text-foreground">Company</h4>
            <div className="mt-5 flex flex-col gap-2.5">
              {companyLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  className="rounded-2xl border border-transparent px-4 py-3 text-sm font-medium text-muted-foreground transition-all hover:border-primary/15 hover:bg-card/65 hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-4 border-t border-border/50 pt-5 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <span>© 2026 AgroVision AI. All rights reserved.</span>
          <div className="flex items-center gap-6">
            <span className="uppercase tracking-[0.18em] text-[11px]">Refined interface</span>
            <span className="uppercase tracking-[0.18em] text-[11px]">Operational focus</span>
          </div>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;


