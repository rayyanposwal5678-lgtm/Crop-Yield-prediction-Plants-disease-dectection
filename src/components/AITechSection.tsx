import { Brain, Cpu, Database, Network } from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";

const techItems = [
  {
    icon: Brain,
    title: "Visual Disease Engine",
    desc: "A disease recognition stack trained for plant imagery review, packaged inside a more premium scan experience and operator-facing result flow.",
    stat: "97.3% validation",
    foot: "EfficientNet transfer learning",
  },
  {
    icon: Cpu,
    title: "Yield Forecast Core",
    desc: "Yield regression signals are translated into a more polished prediction console with confidence, history, and parameter influence framing.",
    stat: "±5% forecast band",
    foot: "Gradient-boosted regression",
  },
  {
    icon: Database,
    title: "Signal Aggregation Layer",
    desc: "Weather, soil, and image-derived inputs can be surfaced in cleaner grouped cards so the interface reads like a single product system.",
    stat: "Multi-source ready",
    foot: "Structured for future dataset expansion",
  },
  {
    icon: Network,
    title: "Recommendation Framework",
    desc: "Intervention cues, scan outputs, and dashboard summaries are now framed with stronger hierarchy so recommendations feel more actionable.",
    stat: "Action-oriented UI",
    foot: "Built for field-to-review workflows",
  },
];

const AITechSection = () => (
  <section className="relative py-16 md:py-24 bg-background border-b border-border overflow-hidden">
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(96,206,54,0.06),transparent_65%)] pointer-events-none" />
    <div className="container relative z-10 mx-auto max-w-6xl px-4">
      <AnimatedSection className="mb-12 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-primary">
          Product architecture
        </div>
        <h2 className="mt-5 text-4xl font-display font-black md:text-5xl text-foreground">
          Built on robust <span className="text-gradient-hero">AI Technology</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          An architecture designed to be inherently clear. The interface now better reflects the sophistication of the system underneath with a classic and highly legible presentation.
        </p>
      </AnimatedSection>

      <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
        {techItems.map((item, index) => (
          <AnimatedSection key={item.title} delay={0.1 + index * 0.1}>
            <div className="glass-panel h-full rounded-3xl p-8 shadow-card transition-all duration-300 hover:shadow-glow hover:border-primary/40">
              
              <div className="flex items-start justify-between gap-4 mb-8">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 shadow-inner">
                  <item.icon className="h-8 w-8 text-primary" />
                </div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-muted/40 px-3 py-1.5 rounded-full border border-border/50">
                  Module 0{index + 1}
                </div>
              </div>

              <h3 className="font-display text-2xl font-black text-foreground">{item.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">{item.desc}</p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="glass rounded-xl px-5 py-4 shadow-sm border-border/40">
                  <p className="text-[10px] uppercase font-bold tracking-[0.22em] text-muted-foreground mb-1">Primary signal</p>
                  <p className="font-display font-black text-foreground text-sm">{item.stat}</p>
                </div>
                <div className="glass rounded-xl px-5 py-4 shadow-sm border-border/40">
                  <p className="text-[10px] uppercase font-bold tracking-[0.22em] text-muted-foreground mb-1">Architecture</p>
                  <p className="font-semibold text-foreground text-sm">{item.foot}</p>
                </div>
              </div>

            </div>
          </AnimatedSection>
        ))}
      </div>
    </div>
  </section>
);

export default AITechSection;
