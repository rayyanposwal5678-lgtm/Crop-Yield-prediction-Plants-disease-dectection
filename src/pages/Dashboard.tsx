import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Sprout, Bug, BarChart3, Activity, Droplets, Sun } from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

const yieldData = [
  { month: "Jan", yield: 2.1, predicted: 2.3 }, { month: "Feb", yield: 2.4, predicted: 2.5 },
  { month: "Mar", yield: 3.1, predicted: 3.0 }, { month: "Apr", yield: 3.8, predicted: 3.6 },
  { month: "May", yield: 4.2, predicted: 4.5 }, { month: "Jun", yield: 4.8, predicted: 4.7 },
  { month: "Jul", yield: 5.1, predicted: 5.2 }, { month: "Aug", yield: 4.9, predicted: 5.0 },
  { month: "Sep", yield: 4.3, predicted: 4.4 }, { month: "Oct", yield: 3.6, predicted: 3.8 },
  { month: "Nov", yield: 2.8, predicted: 3.0 }, { month: "Dec", yield: 2.3, predicted: 2.5 },
];

const cropDistribution = [
  { name: "Wheat", value: 35 }, { name: "Rice", value: 25 }, { name: "Corn", value: 20 },
  { name: "Soybean", value: 12 }, { name: "Other", value: 8 },
];
const PIE_COLORS = ["hsl(152,44%,34%)", "hsl(36,80%,48%)", "hsl(160,50%,34%)", "hsl(82,50%,40%)", "hsl(24,80%,50%)"];

const agrochemicalUsage = [
  { crop: "Cotton", fertilizer: 180, pesticide: 2.5 },
  { crop: "Sugarcane", fertilizer: 250, pesticide: 1.8 },
  { crop: "Rice", fertilizer: 150, pesticide: 2.1 },
  { crop: "Potato", fertilizer: 200, pesticide: 1.5 },
  { crop: "Wheat", fertilizer: 120, pesticide: 1.2 },
];

const activities = [
  { time: "2 min ago", text: "Yield prediction completed for Wheat field B2", icon: TrendingUp, color: "text-primary" },
  { time: "15 min ago", text: "Soil sensor reading: Moisture at 62%, pH 6.5", icon: Droplets, color: "text-chart-emerald" },
  { time: "1 hr ago", text: "Fertilizer logs updated - Avg 140kg/ha applied", icon: Sprout, color: "text-primary" },
  { time: "3 hrs ago", text: "Weather alert: 45mm rainfall expected in next 24h", icon: Sun, color: "text-accent" },
  { time: "5 hrs ago", text: "Dataset imported: cropp-yield.csv parsed", icon: BarChart3, color: "text-primary" },
];

const kpis = [
  { label: "Total Yield", value: "12.4K", unit: "tonnes", change: "+8.2%", up: true, icon: Sprout },
  { label: "Avg Fertilizer", value: "156", unit: "kg/ha", change: "+5.1%", up: true, icon: Activity },
  { label: "Predictive Accuracy", value: "94.2", unit: "%", change: "+1.3%", up: true, icon: BarChart3 },
  { label: "Avg Pesticide", value: "1.8", unit: "kg/ha", change: "-0.2", up: false, icon: Bug },
];

const Dashboard = () => (
  <div className="min-h-screen pt-28 md:pt-32 pb-10 bg-background relative overflow-hidden">
    <div className="absolute top-20 right-10 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
    <div className="absolute bottom-40 left-10 w-[300px] h-[300px] bg-accent/10 rounded-full blur-[100px] pointer-events-none" />

    <div className="container mx-auto px-4 relative z-10">
      <AnimatedSection className="mb-6">
        <h1 className="text-3xl md:text-4xl font-display font-black mb-2 tracking-tight">Operations <span className="text-gradient-hero">Dashboard</span></h1>
        <p className="text-muted-foreground text-sm">Production-grade analytics at a glance.</p>
      </AnimatedSection>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {kpis.map((kpi, i) => (
          <AnimatedSection key={kpi.label} delay={i * 0.08}>
            <div className="glass rounded-3xl p-4 hover-lift relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="flex items-center justify-between mb-3 relative z-10">
                <div className="p-2 rounded-xl bg-primary/8 border border-primary/15">
                  <kpi.icon className="w-4 h-4 text-primary" />
                </div>
                <span className={`text-[10px] font-semibold flex items-center gap-1 px-2 py-0.5 rounded-lg ${kpi.up ? "bg-primary/8 text-primary border border-primary/15" : "bg-destructive/8 text-destructive border border-destructive/15"}`}>
                  {kpi.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {kpi.change}
                </span>
              </div>
              <div className="text-2xl font-display font-bold relative z-10 tracking-tight">{kpi.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5 relative z-10">{kpi.label} <span className="text-muted-foreground/50">-</span> {kpi.unit}</div>
            </div>
          </AnimatedSection>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <AnimatedSection className="lg:col-span-2" delay={0.1}>
          <div className="glass rounded-3xl p-4 h-full">
            <h3 className="font-display text-lg font-black mb-4 tracking-wide">Yield Trend <span className="text-muted-foreground font-normal text-sm">- Actual vs Predicted</span></h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={yieldData}>
                <defs>
                  <linearGradient id="gYield" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" fontSize={10} stroke="hsl(var(--muted-foreground))" tickMargin={8} />
                <YAxis fontSize={10} stroke="hsl(var(--muted-foreground))" tickMargin={8} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))", fontSize: "12px", padding: "8px" }} />
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "5px" }} />
                <Area type="monotone" dataKey="yield" stroke="hsl(var(--primary))" fill="url(#gYield)" strokeWidth={2} name="Actual" />
                <Area type="monotone" dataKey="predicted" stroke="hsl(var(--accent))" fill="transparent" strokeWidth={2} strokeDasharray="5 5" name="Predicted" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={0.2}>
          <div className="glass rounded-3xl p-4 h-full flex flex-col">
            <h3 className="font-display text-lg font-black mb-4 tracking-wide">Crop Distribution</h3>
            <ResponsiveContainer width="100%" height={200} className="flex-1">
              <PieChart>
                <Pie data={cropDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                  {cropDistribution.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))", fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-3 justify-center mt-4">
              {cropDistribution.map((c, i) => (
                <span key={c.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i] }} />
                  {c.name} ({c.value}%)
                </span>
              ))}
            </div>
          </div>
        </AnimatedSection>
      </div>

      <div className="grid lg:grid-cols-3 gap-5 mt-6">
        <AnimatedSection className="lg:col-span-2" delay={0.15}>
          <div className="glass rounded-3xl p-4">
            <h3 className="font-display text-lg font-black mb-4 tracking-wide">Agrochemical Usage <span className="text-muted-foreground font-normal text-sm">by Crop (kg/ha)</span></h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={agrochemicalUsage} layout="vertical" margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" fontSize={10} stroke="hsl(var(--muted-foreground))" tickMargin={8} />
                <YAxis dataKey="crop" type="category" fontSize={10} stroke="hsl(var(--muted-foreground))" width={70} tickMargin={8} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))", fontSize: "12px", padding: "8px" }} />
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "5px" }} />
                <Bar dataKey="fertilizer" name="Fertilizer" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                <Bar dataKey="pesticide" name="Pesticide" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={0.25}>
          <div className="glass rounded-3xl p-4">
            <h3 className="font-display text-lg font-black mb-4 tracking-wide">System Activity</h3>
            <div className="space-y-3">
              {activities.map((a, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-start gap-3"
                >
                  <div className={`mt-0.5 ${a.color}`}>
                    <a.icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs leading-relaxed">{a.text}</p>
                    <span className="text-[10px] text-muted-foreground">{a.time}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </AnimatedSection>
      </div>
    </div>
  </div>
);

export default Dashboard;
