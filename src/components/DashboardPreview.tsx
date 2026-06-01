import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from "recharts";
import { Cloud, Droplets, Thermometer, Wind, ArrowUpRight, Radar, Layers3 } from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";

const yieldData = [
  { month: "Jan", yield: 42 },
  { month: "Feb", yield: 48 },
  { month: "Mar", yield: 55 },
  { month: "Apr", yield: 70 },
  { month: "May", yield: 82 },
  { month: "Jun", yield: 78 },
  { month: "Jul", yield: 90 },
  { month: "Aug", yield: 95 },
  { month: "Sep", yield: 88 },
];

const diseaseData = [
  { name: "Blight", cases: 34 },
  { name: "Mildew", cases: 22 },
  { name: "Rust", cases: 18 },
  { name: "Rot", cases: 12 },
  { name: "Wilt", cases: 8 },
];

const cropDist = [
  { name: "Wheat", value: 35 },
  { name: "Rice", value: 25 },
  { name: "Corn", value: 20 },
  { name: "Soy", value: 20 },
];

// Using design system palette colors
const COLORS = ["hsl(var(--primary))", "hsl(var(--chart-amber))", "hsl(var(--chart-emerald))", "hsl(var(--chart-lime))"];

const weatherItems = [
  { icon: Thermometer, label: "Temperature", value: "28°C", color: "text-status-warning" },
  { icon: Droplets, label: "Humidity", value: "65%", color: "text-status-info" },
  { icon: Wind, label: "Wind", value: "12 km/h", color: "text-muted-foreground" },
  { icon: Cloud, label: "Conditions", value: "Partly Cloudy", color: "text-muted-foreground" },
];

const controlItems = [
  { label: "Command score", value: "91/100", icon: Radar },
  { label: "Decision latency", value: "Low", icon: ArrowUpRight },
  { label: "Panel cohesion", value: "Strong", icon: Layers3 },
];

const DashboardPreview = () => (
  <section className="relative py-16 md:py-24 border-b border-border bg-background">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(96,206,54,0.08),transparent_50%)] pointer-events-none" />
    <div className="container relative z-10 mx-auto max-w-6xl px-4">
      <AnimatedSection className="mb-12 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-primary">
          Analytics view
        </div>
        <h2 className="mt-5 text-4xl font-display font-black md:text-5xl text-foreground">
          Smart <span className="text-gradient-hero">Dashboard</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          A denser but more refined analytics surface relying on classic UI principles: clear cards, crisp layouts, and no visual clutter.
        </p>
      </AnimatedSection>

      <AnimatedSection delay={0.15}>
        <div className="glass-panel rounded-3xl p-6 md:p-8 shadow-xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl glass px-6 py-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground font-bold mb-1">Overview surface</p>
              <p className="font-display text-2xl font-black text-foreground">Farm operations dashboard</p>
            </div>
            <div className="rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary">
              Live preview
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            {weatherItems.map((item, i) => (
              <AnimatedSection key={item.label} delay={0.2 + i * 0.05}>
                <div className="glass rounded-2xl p-5 shadow-card transition-all hover:shadow-glow hover:border-primary/30">
                  <item.icon className={`h-6 w-6 ${item.color} mb-4`} />
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground mb-1">{item.label}</p>
                  <p className="font-display text-xl font-black text-foreground">{item.value}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="grid gap-6">
              <AnimatedSection delay={0.3}>
                <div className="glass rounded-2xl p-6 shadow-card">
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground mb-1">Yield patterns</p>
                      <p className="font-display text-xl font-black text-foreground">Seasonal performance trend</p>
                    </div>
                  <div className="rounded-full bg-status-success/15 px-4 py-1.5 text-xs font-bold text-status-success">Upward</div>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={yieldData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="yieldGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                        <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                    <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontWeight: 600 }}
                    />
                    <Area type="monotone" dataKey="yield" stroke="hsl(var(--primary))" fill="url(#yieldGrad)" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              </AnimatedSection>

              <AnimatedSection delay={0.4}>
              <div className="glass rounded-2xl p-6 shadow-card">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground mb-1">Disease load</p>
                    <p className="font-display text-xl font-black text-foreground">Frequency by category</p>
                  </div>
                  <div className="rounded-full bg-status-warning/15 px-4 py-1.5 text-xs font-bold text-status-warning">Tracked</div>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={diseaseData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                    <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontWeight: 600 }}
                      cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                    />
                    <Bar dataKey="cases" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} maxBarSize={50} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              </AnimatedSection>
            </div>

            <div className="grid gap-6 flex-1 content-start">
              <AnimatedSection delay={0.45}>
              <div className="glass rounded-2xl p-6 shadow-card">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground mb-1">Crop portfolio</p>
                    <p className="font-display text-xl font-black text-foreground">Distribution</p>
                  </div>
                  <div className="rounded-full bg-status-info/15 px-4 py-1.5 text-xs font-bold text-status-info">Balanced</div>
                </div>
                
                <div className="flex justify-center mb-6">
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie data={cropDist} cx="50%" cy="50%" outerRadius={90} innerRadius={60} dataKey="value" stroke="none" paddingAngle={2}>
                        {cropDist.map((item, index) => (
                          <Cell key={item.name} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                <div className="grid gap-2">
                  {cropDist.map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between rounded-xl border border-border/40 bg-card/40 px-4 py-3 shadow-sm">
                      <div className="flex items-center gap-4">
                        <span className="h-4 w-4 rounded-full border border-background shadow-sm" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span className="font-semibold text-foreground">{item.name}</span>
                      </div>
                      <span className="font-bold text-muted-foreground">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
              </AnimatedSection>

              <AnimatedSection delay={0.5}>
              <div className="glass rounded-2xl p-6 shadow-card">
                <div className="mb-6">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground mb-1">Command notes</p>
                  <p className="font-display text-xl font-black text-foreground">Operator sidebar</p>
                </div>
                <div className="grid gap-4">
                  {controlItems.map((item) => (
                    <div key={item.label} className="flex items-center gap-4 rounded-xl border border-border/40 bg-card/40 px-4 py-3 shadow-sm">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
                        <item.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground">{item.label}</p>
                        <p className="font-display font-black text-foreground">{item.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              </AnimatedSection>
            </div>
          </div>
        </div>
      </AnimatedSection>
    </div>
  </section>
);

export default DashboardPreview;
