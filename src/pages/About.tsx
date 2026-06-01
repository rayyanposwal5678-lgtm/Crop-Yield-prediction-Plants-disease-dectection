
import { Award, Globe, Heart, Leaf, Lightbulb, Target, Users } from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";

const values = [
  { icon: Heart, title: "Sustainability", desc: "We believe in agriculture that nourishes both people and the planet." },
  { icon: Target, title: "Precision", desc: "Data-driven decisions lead to better outcomes for every farmer." },
  { icon: Users, title: "Community", desc: "Building a global network of empowered, tech-savvy farmers." },
  { icon: Lightbulb, title: "Innovation", desc: "Pushing the boundaries of what AI can do for agriculture." },
];

const timeline = [
  { year: "2021", title: "Founded", desc: "AgriVision started as a research project at MIT's agriculture lab." },
  { year: "2022", title: "First Model", desc: "Launched crop yield prediction with 85% accuracy across 10 crops." },
  { year: "2023", title: "Disease AI", desc: "Plant disease detection added, reaching 92% accuracy on 30+ diseases." },
  { year: "2024", title: "Global Expansion", desc: "Expanded to 15 countries, serving over 10,000 farmers." },
  { year: "2025", title: "Smart Dashboard", desc: "Integrated analytics platform with real-time monitoring launched." },
  { year: "2026", title: "15K+ Farmers", desc: "Surpassed 15,000 active users with 99%+ prediction accuracy." },
];



const About = () => (
  <div className="min-h-screen pb-10 pt-28 md:pt-32">
    <div className="container mx-auto max-w-6xl px-4">
      <AnimatedSection className="mb-10 pt-3 text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground">
          <Leaf className="h-4 w-4" /> Our Mission
        </div>
        <h1 className="mx-auto mb-5 max-w-3xl font-display text-3xl font-black leading-tight md:text-5xl">
          Transforming Agriculture Through <span className="text-gradient-hero">Artificial Intelligence</span>
        </h1>
        <p className="mx-auto max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
          We're on a mission to empower every farmer with cutting-edge AI tools that increase yields, reduce crop loss, and build a more sustainable food system for generations to come.
        </p>
      </AnimatedSection>

      <AnimatedSection className="mb-12">
        <div className="grid grid-cols-2 gap-5 rounded-[26px] gradient-hero p-6 text-center md:grid-cols-4 md:gap-6 md:p-7">
          {[
            { val: "15K+", label: "Farmers" },
            { val: "50+", label: "Crop Types" },
            { val: "15", label: "Countries" },
            { val: "2M+", label: "Predictions" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="font-display text-2xl font-bold text-primary-foreground md:text-3xl">{stat.val}</div>
              <div className="mt-1 text-sm text-primary-foreground/70">{stat.label}</div>
            </div>
          ))}
        </div>
      </AnimatedSection>

      <AnimatedSection className="mb-12">
        <h2 className="mb-6 text-center font-display text-2xl font-black md:text-4xl">
          Our <span className="text-accent">Values</span>
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {values.map((value, index) => (
            <AnimatedSection key={value.title} delay={index * 0.08}>
              <div className="glass rounded-3xl p-5 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl gradient-hero">
                  <value.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="mb-2 font-display text-lg font-black text-foreground">{value.title}</h3>
                <p className="text-sm leading-6 text-muted-foreground">{value.desc}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </AnimatedSection>

      <AnimatedSection className="mb-12">
        <h2 className="mb-6 text-center font-display text-2xl font-black md:text-4xl">
          Our <span className="text-gradient-hero">Journey</span>
        </h2>
        <div className="relative mx-auto max-w-3xl">
          <div className="absolute bottom-0 left-4 top-0 w-px bg-border" />
          <div className="space-y-4">
            {timeline.map((item, index) => (
              <AnimatedSection key={item.year} delay={index * 0.06}>
                <div className="relative flex items-start gap-4">
                  <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full gradient-hero">
                    <Award className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <div className="glass rounded-3xl flex-1 px-4 py-3.5">
                    <div className="text-sm font-bold text-accent">{item.year}</div>
                    <h4 className="font-display text-lg font-black text-foreground">{item.title}</h4>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </AnimatedSection>



      <AnimatedSection>
        <div className="rounded-[26px] gradient-accent p-6 text-center md:p-8">
          <Globe className="mx-auto mb-4 h-10 w-10 text-accent-foreground" />
          <h2 className="mb-3 font-display text-2xl font-black text-accent-foreground md:text-3xl">
            Join the AgriVision Community
          </h2>
          <p className="mx-auto max-w-xl text-sm leading-7 text-accent-foreground/80 md:text-base">
            Whether you're a small-scale farmer or managing thousands of hectares, AgriVision has the tools to help you succeed.
          </p>
        </div>
      </AnimatedSection>
    </div>
  </div>
);

export default About;

