import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bot,
  Bug,
  ChevronRight,
  Droplets,
  Globe2,
  Radar,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import AnimatedSection from "@/components/AnimatedSection";
import StatCounter from "@/components/StatCounter";
import TypeWriter from "@/components/TypeWriter";
import LiveDemoSection from "@/components/LiveDemoSection";
import DashboardPreview from "@/components/DashboardPreview";
import AITechSection from "@/components/AITechSection";
import TestimonialCarousel from "@/components/TestimonialCarousel";

const features = [
  {
    icon: BarChart3,
    title: "Yield Prediction Studio",
    desc: "Forecast crop output with a cleaner planning interface across soil balance, climate fit, and confidence scores.",
    meta: "Scenario planning",
    note: "Built for field managers and reporting teams.",
    link: "/yield-prediction",
  },
  {
    icon: Bug,
    title: "Visual Disease Triage",
    desc: "Scan leaf images through a sharper diagnosis flow that surfaces severity, confidence, and next-action cues.",
    meta: "Scan workflow",
    note: "Designed to keep decision latency low.",
    link: "/disease-detection",
  },
  {
    icon: Radar,
    title: "Operational Command Layer",
    desc: "Bring yield, disease, and weather signals into one polished control surface for day-to-day coordination.",
    meta: "Unified oversight",
    note: "Readable in both review meetings and field ops.",
    link: "/dashboard",
  },
  {
    icon: Sparkles,
    title: "Recommendation Engine",
    desc: "Package insights into more persuasive operational guidance with clear UI cues and stronger presentation quality.",
    meta: "Action planning",
    note: "Sharper framing for rapid response.",
    link: "/about",
  },
];

const benefits = [
  {
    icon: Zap,
    title: "Fast visual comprehension",
    desc: "The interface is structured for quick signal pickup, not long analytical hunting.",
  },
  {
    icon: ShieldCheck,
    title: "Executive presentation quality",
    desc: "Dashboards and cards are styled to look credible in client, stakeholder, and internal review settings.",
  },
  {
    icon: Globe2,
    title: "Built for real operators",
    desc: "Every module stays readable under pressure, whether used by a grower, analyst, or farm coordinator.",
  },
];

const heroStats = [
  { value: "+18%", label: "forecast lift" },
  { value: "2.4M", label: "field scans" },
  { value: "93", label: "active regions" },
  { value: "24/7", label: "signal uptime" },
];

const controlHighlights = [
  { icon: TrendingUp, label: "Yield outlook", value: "Up 14%" },
  { icon: Droplets, label: "Water status", value: "Balanced" },
  { icon: Activity, label: "Health signal", value: "Stable" },
];

const commandFeed = [
  { title: "Irrigation rhythm", value: "Optimized", delta: "+6%" },
  { title: "Disease scan queue", value: "06 active", delta: "Live" },
  { title: "Regional weather fit", value: "Strong", delta: "92/100" },
];

const trustRibbon = [
  "Yield planning",
  "Disease review",
  "Weather intelligence",
  "Executive dashboards",
  "Farmer reporting",
  "Field command",
];

const barHeights = [44, 62, 58, 78, 72, 90, 84];

const sliderImages = [
  "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=1920&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1559884743-74a57598c6c7?q=80&w=1920&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1605000797499-95a51c5269ae?q=80&w=1920&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1574943320219-553eb213f72d?q=80&w=1920&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1920&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1464226184884-fa280b87c399?q=80&w=1920&auto=format&fit=crop",
];

const Index = () => {
  const [sliderIndex, setSliderIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSliderIndex((prev) => (prev + 1) % sliderImages.length);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border pt-24 pb-20 md:pt-36 md:pb-32 min-h-[80vh] flex items-center">
        {/* Full Layout Background Slider */}
        <div className="absolute inset-0 z-0">
          <AnimatePresence mode="wait">
            <motion.img
              key={sliderIndex}
              src={sliderImages[sliderIndex]}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
              className="absolute inset-0 w-full h-full object-cover"
              alt="Agrovision background"
            />
          </AnimatePresence>
          {/* Gradient Overlay for Text Readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/30 z-10" />
        </div>

        <div className="container mx-auto max-w-7xl px-4 relative z-20">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-extrabold leading-tight tracking-tight text-foreground md:text-6xl lg:text-[4.8rem]">
              Next-generation
              <span className="block text-primary">farm intelligence.</span>
            </h1>

            <p className="mt-6 text-xl leading-relaxed text-foreground/80 font-medium">
              Transform raw environmental signals into an elegant operating interface for your agribusiness. Look clean, fast, and clear without the clutter.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Button asChild size="lg" className="h-14 rounded-full px-8 text-base shadow-lg hover:scale-105 transition-transform">
                <Link to="/yield-prediction">
                  Launch Platform
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-14 rounded-full px-8 text-base shadow-md bg-background/50 backdrop-blur-md hover:bg-background/80 hover:scale-105 transition-transform"
              >
                <Link to="/dashboard">View Dashboard</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Slider Controls */}
        <div className="absolute bottom-10 left-0 right-0 gap-3 flex justify-center z-20">
          {sliderImages.map((_, i) => (
            <button
              key={i}
              onClick={() => setSliderIndex(i)}
              className={`h-2.5 rounded-full transition-all duration-300 shadow-sm ${i === sliderIndex ? "w-10 bg-primary" : "w-3 bg-white/60 hover:bg-white"}`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Trust Ribbon */}
      <section className="relative py-6 mb-6 border-b border-border bg-background">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(96,206,54,0.06),transparent_65%)] pointer-events-none" />
        <div className="container mx-auto max-w-6xl px-4 relative z-10">
          <div className="overflow-hidden flex min-w-max gap-4">
            <motion.div
              animate={{ x: ["0%", "-50%"] }}
              transition={{ repeat: Infinity, duration: 24, ease: "linear" }}
              className="flex min-w-max gap-4"
            >
              {[...trustRibbon, ...trustRibbon].map((item, index) => (
                <div key={`${item}-${index}`} className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-muted-foreground shadow-card">
                  <ChevronRight className="h-4 w-4 text-primary opacity-60" />
                  {item}
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Statistics Block */}
      <section className="relative py-12 md:py-16 overflow-hidden bg-background">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(96,206,54,0.06),transparent_50%)] pointer-events-none" />
        <div className="container relative z-10 mx-auto max-w-6xl px-4">
          <AnimatedSection delay={0.2}>
            <div className="glass-panel grid grid-cols-2 gap-6 md:grid-cols-4 rounded-3xl p-8 shadow-card border border-border/50">
              <StatCounter end={150} suffix="K+" label="Farmers Empowered" />
              <StatCounter end={38} suffix="+" label="Crop Varieties" />
              <StatCounter end={97} suffix="%" label="Validation Accuracy" />
              <StatCounter end={2} suffix="M+" label="Scans Completed" />
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-16 md:py-24 bg-background">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(96,206,54,0.05),transparent_60%)] pointer-events-none" />
        <div className="container relative z-10 mx-auto max-w-6xl px-4">
          <AnimatedSection className="mb-10 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-primary">
              Platform capabilities
            </div>
            <h2 className="mt-5 text-4xl font-display font-black md:text-5xl text-foreground">
              Built on a <span className="text-gradient-hero">solid foundation</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              Clear visual hierarchy, sensible padding, and deliberate styling make the product trustworthy, usable, and truly professional.
            </p>
          </AnimatedSection>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {features.map((feature, index) => (
              <AnimatedSection key={feature.title} delay={index * 0.08}>
                <Link to={feature.link} className="group block h-full">
                  <div className="relative flex h-full flex-col overflow-hidden rounded-3xl glass-panel p-6 shadow-card transition-all duration-300 hover:shadow-glow hover:border-primary/40">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-inner">
                        <feature.icon className="h-6 w-6" />
                      </div>
                      <div className="text-[10px] font-bold uppercase text-muted-foreground/60">0{index + 1}</div>
                    </div>
                    <div className="mt-6 inline-flex self-start rounded-full bg-muted/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground border border-border/50">
                      {feature.meta}
                    </div>
                    <h3 className="mt-4 font-display text-xl font-black text-foreground">{feature.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground flex-grow">{feature.desc}</p>
                    <div className="my-5 border-t border-border/60" />
                    <p className="text-sm text-muted-foreground">{feature.note}</p>
                    <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary group-hover:underline">
                      Explore module
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </Link>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      <LiveDemoSection />
      <DashboardPreview />
      <AITechSection />

      {/* Benefits Section */}
      <section className="relative py-16 md:py-24 bg-background border-y border-border overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(96,206,54,0.06),transparent_65%)] pointer-events-none" />
        <div className="container relative z-10 mx-auto max-w-6xl px-4">
          <AnimatedSection className="mb-14 text-center">
            <h2 className="text-4xl font-display font-black md:text-5xl text-foreground">
              Why agronomy teams choose <span className="text-gradient-hero">AgroVision AI</span>
            </h2>
          </AnimatedSection>

          <div className="grid gap-6 md:grid-cols-3">
            {benefits.map((benefit, index) => (
              <AnimatedSection key={benefit.title} delay={index * 0.1}>
                <div className="h-full rounded-3xl glass-panel p-9 shadow-card transition-all duration-300 hover:shadow-glow hover:border-primary/40">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 border border-accent/20 text-accent mb-6 shadow-inner">
                    <benefit.icon className="h-8 w-8" />
                  </div>
                  <h3 className="font-display text-2xl font-black text-foreground">{benefit.title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-muted-foreground">{benefit.desc}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto max-w-6xl px-4">
          <AnimatedSection className="mb-10 text-center">
            <h2 className="text-4xl font-display font-black md:text-5xl text-foreground">
              Trusted by <span className="text-primary">farmers worldwide</span>
            </h2>
          </AnimatedSection>
          <TestimonialCarousel />
        </div>
      </section>

      <section className="pb-16 md:pb-24">
        <div className="container mx-auto max-w-6xl px-4">
          <AnimatedSection>
            <div className="rounded-3xl border border-border bg-foreground px-6 py-12 text-center shadow-lg md:px-12 md:py-16 overflow-hidden relative">
              <div className="relative z-10">
                <p className="text-xs font-bold uppercase tracking-widest text-background/70 mb-4">Ready for deployment</p>
                <h2 className="text-3xl font-display font-black text-background md:text-5xl">
                  Step into a cleaner operational experience.
                </h2>
                <p className="mx-auto mt-5 max-w-2xl text-lg text-background/80">
                  Join leading agribusinesses and take advantage of our refined product interface tailored exactly for field workflows.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm text-background whitespace-nowrap">
                  <div className="rounded-full bg-background/20 px-4 py-2 font-medium">Higher perceived quality</div>
                  <div className="rounded-full bg-background/20 px-4 py-2 font-medium">Sharper UX hierarchy</div>
                  <div className="rounded-full bg-background/20 px-4 py-2 font-medium">Stronger first impression</div>
                </div>
                <Button asChild size="lg" className="mt-10 h-14 rounded-full border-2 border-background bg-background text-foreground hover:bg-background/90 px-8 text-base shadow-xl">
                  <Link to="/yield-prediction">
                    Start Predicting Now
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </div>
  );
};

export default Index;
