import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Sprout, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";

const navItems = [
  { path: "/", label: "Home" },
  { path: "/yield-prediction", label: "Yield Prediction" },
  { path: "/disease-detection", label: "Disease Detection" },
  { path: "/dashboard", label: "Dashboard" },
  { path: "/about", label: "About" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <div className="fixed inset-x-0 top-0 z-50 px-4 pt-3 pointer-events-none">
      <nav className="container mx-auto max-w-6xl pointer-events-auto">
        <div className={`flex items-center justify-between gap-3 rounded-full px-2.5 py-1.5 transition-all duration-400 ${scrolled ? "glass-navbar" : "border border-white/40 dark:border-white/10 bg-background/60 backdrop-blur-xl shadow-card"}`}>
          <Link to="/" className="flex min-w-0 items-center gap-2.5 rounded-full px-1.5 py-1 transition-opacity hover:opacity-90">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full gradient-hero text-primary-foreground shadow-glow">
              <Sprout className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="truncate font-display text-base font-black tracking-tight text-foreground">AgroVision AI</div>
              <div className="hidden text-[9px] uppercase tracking-[0.24em] text-muted-foreground sm:block">Precision Agriculture Suite</div>
            </div>
          </Link>

          <div className="hidden md:flex flex-1 justify-center">
            <div className="flex items-center gap-0.5 rounded-full border border-white/40 dark:border-white/10 bg-card/65 px-1.5 py-1 shadow-card backdrop-blur-xl">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`rounded-full px-3 py-1.5 text-[13px] font-semibold transition-all duration-300 ${isActive ? "bg-primary text-primary-foreground shadow-card" : "text-muted-foreground hover:bg-background/70 hover:text-foreground"}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <Button asChild variant="outline" className="h-10 rounded-full border-white/45 bg-card/70 px-4 text-[13px] font-semibold text-foreground hover:bg-card">
              <Link to="/yield-prediction">Launch Tools</Link>
            </Button>
            <div className="rounded-full border border-white/45 dark:border-white/10 bg-card/70 p-1 shadow-card">
              <ThemeToggle />
            </div>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <div className="rounded-full border border-white/45 dark:border-white/10 bg-card/70 p-1 shadow-card">
              <ThemeToggle />
            </div>
            <button
              onClick={() => setOpen((current) => !current)}
              className="rounded-full border border-white/45 dark:border-white/10 bg-card/70 p-2 text-foreground shadow-card transition-colors hover:bg-card"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -18, scale: 0.97 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              className="mt-3 rounded-[24px] glass-panel p-4 md:hidden"
            >
              <div className="mb-3 rounded-2xl border border-primary/15 bg-primary/8 px-3 py-2.5">
                <p className="text-[10px] uppercase tracking-[0.28em] text-primary">Platform</p>
                <p className="mt-1 text-sm text-muted-foreground">Use the core tools from one clean control bar.</p>
              </div>

              <div className="flex flex-col gap-1.5">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`rounded-2xl px-3.5 py-2.5 text-[13px] font-semibold transition-all ${isActive ? "bg-primary text-primary-foreground shadow-card" : "bg-card/60 text-muted-foreground hover:bg-background/80 hover:text-foreground"}`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              <Button asChild className="mt-3 h-11 w-full rounded-2xl gradient-hero text-sm font-semibold text-primary-foreground shadow-glow">
                <Link to="/yield-prediction">Open Prediction Suite</Link>
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </div>
  );
};

export default Navbar;
