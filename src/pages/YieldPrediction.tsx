import { startTransition, useEffect, useRef, useState } from "react";
import heroImage from "../assets/hero-farm.jpg";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, ArrowUpRight, CloudRain, Leaf, Sprout, TestTube2, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";

import AnimatedSection from "@/components/AnimatedSection";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { fetchYieldOptions, predictYield, type YieldOptionsResponse, type YieldPredictionRequest, type YieldPredictionResponse } from "@/lib/api";

type YieldForm = YieldPredictionRequest;

const MetricCard = ({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: string; tone: string }) => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass flex items-center gap-3 rounded-2xl p-3.5">
    <div className={`rounded-2xl p-2 ${tone}`}>
      <Icon className="h-3.5 w-3.5" />
    </div>
    <div>
      <p className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
      <p className="font-display text-base font-black text-foreground">{value}</p>
    </div>
  </motion.div>
);

const ParameterSlider = ({
  label,
  value,
  min,
  max,
  step,
  accentClass,
  onValueChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  accentClass?: string;
  onValueChange: (value: number) => void;
}) => (
  <div className="rounded-2xl border border-white/20 bg-card/35 p-3">
    <div className="mb-1.5 flex items-center justify-between gap-3 text-[12px]">
      <span className={`font-semibold text-foreground ${accentClass ?? ""}`}>{label}</span>
      <span className="font-display text-sm font-black text-foreground">{value}</span>
    </div>
    <Slider
      value={[value]}
      min={min}
      max={max}
      step={step}
      onValueChange={(values) => onValueChange(values[0] ?? value)}
      className="[&_[role=slider]]:h-4 [&_[role=slider]]:w-4 [&_[role=slider]]:border-2 [&_[role=slider]]:border-primary [&_[role=slider]]:bg-background [&_[role=slider]]:shadow-card [&_[data-radix-slider-track]]:h-1.5 [&_[data-radix-slider-track]]:bg-primary/10 [&_[data-radix-slider-range]]:gradient-hero"
    />
  </div>
);

const NumberField = ({
  label,
  value,
  min,
  max,
  step,
  unit,
  onValueChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onValueChange: (value: number) => void;
}) => (
  <div className="space-y-2 rounded-2xl border border-white/20 bg-card/35 p-3">
    <div className="flex items-center justify-between gap-3">
      <label className="text-[12px] font-semibold text-foreground">{label}</label>
      <span className="text-[11px] text-muted-foreground">{unit ?? ""}</span>
    </div>
    <Input
      type="number"
      value={value}
      min={min}
      max={max}
      step={step}
      onChange={(event) => onValueChange(Number(event.target.value))}
      className="h-10 rounded-2xl border-white/25 bg-background/70 px-3.5 text-sm shadow-card"
    />
  </div>
);

const sliderFields = [
  { key: "nitrogen", label: "Nitrogen (N)", step: 1 },
  { key: "phosphorus", label: "Phosphorus (P)", step: 1 },
  { key: "potassium", label: "Potassium (K)", step: 1 },
  { key: "soilPh", label: "Soil pH", step: 0.1 },
  { key: "soilMoisture", label: "Soil Moisture (%)", step: 1, accentClass: "text-primary" },
  { key: "rainfall", label: "Rainfall (mm)", step: 1, accentClass: "text-primary" },
  { key: "temperature", label: "Temperature (C)", step: 0.1, accentClass: "text-chart-orange" },
  { key: "humidity", label: "Humidity (%)", step: 1 },
] as const;

const advancedFields = [
  { key: "organicCarbon", label: "Organic Carbon", step: 0.01 },
  { key: "sunlightHours", label: "Sunlight Hours", step: 0.1, unit: "hrs" },
  { key: "windSpeed", label: "Wind Speed", step: 0.1, unit: "m/s" },
  { key: "altitude", label: "Altitude", step: 1, unit: "m" },
  { key: "fertilizerUsed", label: "Fertilizer Used", step: 0.1, unit: "kg" },
  { key: "pesticideUsed", label: "Pesticide Used", step: 0.1, unit: "kg" },
] as const;

const YieldPrediction = () => {
  const [options, setOptions] = useState<YieldOptionsResponse | null>(null);
  const [form, setForm] = useState<YieldForm | null>(null);
  const [result, setResult] = useState<YieldPredictionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const pageTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    const loadOptions = async () => {
      try {
        const response = await fetchYieldOptions();
        if (!cancelled) {
          setOptions(response);
          setForm({ ...response.defaults });
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : "Unable to load yield dataset.");
        }
      }
    };

    void loadOptions();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!loading && result) {
      pageTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [loading, result]);

  const updateField = <K extends keyof YieldForm>(field: K, value: YieldForm[K]) => {
    setForm((current) => (current ? { ...current, [field]: value } : current));
  };

  const numericRange = (field: keyof YieldForm) => {
    const definition = options?.numeric[String(field)];
    return {
      min: definition?.min ?? 0,
      max: definition?.max ?? 100,
    };
  };

  const handlePredict = async () => {
    if (!form) {
      return;
    }

    setLoading(true);
    setLoadingProgress(10);
    const progressTimer = window.setInterval(() => {
      setLoadingProgress((current) => Math.min(current + Math.random() * 10, 92));
    }, 180);

    try {
      const response = await predictYield(form);
      window.clearInterval(progressTimer);
      setLoadingProgress(100);
      startTransition(() => {
        setResult(response);
      });
      window.setTimeout(() => {
        setLoading(false);
        setLoadingProgress(0);
      }, 220);
    } catch (error) {
      window.clearInterval(progressTimer);
      setLoading(false);
      setLoadingProgress(0);
      toast.error(error instanceof Error ? error.message : "Yield prediction failed.");
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background pb-6 pt-28 md:pt-32">
      <div ref={pageTopRef} className="container relative z-10 mx-auto max-w-7xl px-4">
        <AnimatedSection className="mb-6 text-center">
          <h1 className="font-display text-3xl font-black tracking-tight text-foreground md:text-4xl">
            Crop <span className="text-gradient-hero">Yield Prediction</span>
          </h1>
          <p className="mx-auto mt-2 max-w-3xl text-sm text-muted-foreground md:text-base">
            Predict yield strictly from the main agronomic dataset in the project.
          </p>
        </AnimatedSection>

        <div className="grid items-start gap-4 xl:grid-cols-[1.02fr_1.28fr]">
          <AnimatedSection delay={0.08}>
            <div className="glass-panel space-y-4 rounded-3xl p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 shadow-card">
                  <Sprout className="h-3.5 w-3.5 text-primary" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-black text-foreground">Input Parameters</h2>
                  <p className="text-[11px] text-muted-foreground">
                    Every field here maps directly to columns inside used-main/cropp-yield.csv.
                  </p>
                </div>
              </div>

              {!options || !form ? (
                <div className="rounded-2xl border border-border/50 bg-card/35 p-5 text-sm text-muted-foreground">
                  Loading dataset options...
                </div>
              ) : (
                <>
                  <div>
                    <div className="mb-3 text-[9px] uppercase tracking-[0.22em] text-muted-foreground">Crop Details</div>
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-foreground">Crop Type</label>
                        <Select value={form.cropType} onValueChange={(value) => updateField("cropType", value)}>
                          <SelectTrigger className="h-10 rounded-2xl border-white/25 bg-background/70 px-3.5 text-sm shadow-card">
                            <SelectValue placeholder="Select crop" />
                          </SelectTrigger>
                          <SelectContent>
                            {options.categorical.cropTypes.map((crop) => (
                              <SelectItem key={crop} value={crop}>{crop}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-foreground">Soil Type</label>
                        <Select value={form.soilType} onValueChange={(value) => updateField("soilType", value)}>
                          <SelectTrigger className="h-10 rounded-2xl border-white/25 bg-background/70 px-3.5 text-sm shadow-card">
                            <SelectValue placeholder="Select soil" />
                          </SelectTrigger>
                          <SelectContent>
                            {options.categorical.soilTypes.map((soil) => (
                              <SelectItem key={soil} value={soil}>{soil}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-foreground">Season</label>
                        <Select value={form.season} onValueChange={(value) => updateField("season", value)}>
                          <SelectTrigger className="h-10 rounded-2xl border-white/25 bg-background/70 px-3.5 text-sm shadow-card">
                            <SelectValue placeholder="Select season" />
                          </SelectTrigger>
                          <SelectContent>
                            {options.categorical.seasons.map((season) => (
                              <SelectItem key={season} value={season}>{season}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-foreground">Region</label>
                        <Select value={form.region} onValueChange={(value) => updateField("region", value)}>
                          <SelectTrigger className="h-10 rounded-2xl border-white/25 bg-background/70 px-3.5 text-sm shadow-card">
                            <SelectValue placeholder="Select region" />
                          </SelectTrigger>
                          <SelectContent>
                            {options.categorical.regions.map((region) => (
                              <SelectItem key={region} value={region}>{region}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-foreground">Irrigation</label>
                        <Select value={form.irrigationType} onValueChange={(value) => updateField("irrigationType", value)}>
                          <SelectTrigger className="h-10 rounded-2xl border-white/25 bg-background/70 px-3.5 text-sm shadow-card">
                            <SelectValue placeholder="Select irrigation" />
                          </SelectTrigger>
                          <SelectContent>
                            {options.categorical.irrigationTypes.map((item) => (
                              <SelectItem key={item} value={item}>{item}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="rounded-2xl border border-border/50 bg-card/40 px-3.5 py-3 text-[11px] text-muted-foreground">
                        Model fit: R2 {options.metrics.rSquared} - RMSE {options.metrics.rmse}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-border/50 pt-4">
                    <div className="mb-3 text-[9px] uppercase tracking-[0.22em] text-muted-foreground">Soil Metrics</div>
                    <div className="grid gap-3 md:grid-cols-2 md:[&>*:last-child]:col-span-2">
                      {sliderFields.slice(0, 5).map((field) => {
                        const range = numericRange(field.key);
                        return (
                          <ParameterSlider
                            key={field.key}
                            label={field.label}
                            value={form[field.key] as number}
                            min={range.min}
                            max={range.max}
                            step={field.step}
                            accentClass={field.accentClass}
                            onValueChange={(value) => updateField(field.key, Number(value.toFixed(field.step < 1 ? 1 : 0)) as YieldForm[typeof field.key])}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-border/50 pt-4">
                    <div className="mb-3 text-[9px] uppercase tracking-[0.22em] text-muted-foreground">Weather Conditions</div>
                    <div className="grid gap-3 md:grid-cols-2 md:[&>*:last-child]:col-span-2">
                      {sliderFields.slice(5).map((field) => {
                        const range = numericRange(field.key);
                        return (
                          <ParameterSlider
                            key={field.key}
                            label={field.label}
                            value={form[field.key] as number}
                            min={range.min}
                            max={range.max}
                            step={field.step}
                            accentClass={field.accentClass}
                            onValueChange={(value) => updateField(field.key, Number(value.toFixed(field.step < 1 ? 1 : 0)) as YieldForm[typeof field.key])}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <Accordion type="single" collapsible>
                    <AccordionItem value="advanced" className="border-t border-border/50">
                      <AccordionTrigger className="py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground hover:no-underline">
                        Advanced Dataset Parameters
                      </AccordionTrigger>
                      <AccordionContent className="pt-0">
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                          {advancedFields.map((field) => {
                            const range = numericRange(field.key);
                            return (
                              <NumberField
                                key={field.key}
                                label={field.label}
                                value={form[field.key] as number}
                                min={range.min}
                                max={range.max}
                                step={field.step}
                                unit={field.unit}
                                onValueChange={(value) => updateField(field.key, value as YieldForm[typeof field.key])}
                              />
                            );
                          })}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>

                  <Button onClick={handlePredict} disabled={loading} className="h-11 w-full rounded-2xl border-0 gradient-hero text-sm font-semibold text-primary-foreground shadow-glow">
                    {loading ? `Predicting... ${Math.round(loadingProgress)}%` : "Predict Yield"}
                  </Button>
                </>
              )}
            </div>
          </AnimatedSection>

          <div className="space-y-4">
            <AnimatePresence mode="wait">
              {loading && (
                <motion.div key="loading" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="glass-panel flex min-h-[380px] flex-col items-center justify-center rounded-3xl p-6 text-center">
                  <div className="relative mb-5 flex h-20 w-20 items-center justify-center">
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} className="absolute inset-0 rounded-full border-2 border-dashed border-primary/35" />
                    <div className="absolute inset-4 flex items-center justify-center rounded-full border border-primary/20 bg-card/80">
                      <Activity className="h-7 w-7 text-primary" />
                    </div>
                  </div>
                  <h3 className="font-display text-xl font-black text-foreground">Analyzing main dataset matches</h3>
                  <p className="mt-2.5 max-w-lg text-sm text-muted-foreground">
                    Comparing the current field profile only against used-main/cropp-yield.csv.
                  </p>
                  <div className="mt-6 h-2 w-full max-w-xl overflow-hidden rounded-full border border-border/50 bg-card">
                    <div className="gradient-hero h-full transition-all duration-200" style={{ width: `${loadingProgress}%` }} />
                  </div>
                </motion.div>
              )}

              {!loading && result && form && (
                <motion.div key="result" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                  <div className="glass-panel relative overflow-hidden rounded-3xl border border-primary/15 p-4 md:p-5">
                    <img src={heroImage} alt="Yield analysis background" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.04]" />
                    <div className="relative z-10 text-center">
                      <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">Predicted result</p>
                      <div className="mt-2 font-display text-5xl font-black text-gradient-hero md:text-6xl">{result.predictedYield}</div>
                      <p className="mt-1.5 text-base text-muted-foreground">tonnes per hectare</p>
                      <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-[13px] font-semibold text-primary">
                        <TrendingUp className="h-4 w-4" /> {result.confidence}% confidence score
                      </div>
                      <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">{result.explanation}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <MetricCard icon={Leaf} label="Crop" value={form.cropType} tone="border border-primary/20 bg-primary/10 text-primary" />
                    <MetricCard icon={TestTube2} label="Soil Type" value={form.soilType} tone="border border-accent/20 bg-accent/10 text-accent" />
                    <MetricCard icon={Sprout} label="Soil Health" value={`${result.soilHealthScore}%`} tone="border border-chart-emerald/20 bg-chart-emerald/10 text-chart-emerald" />
                    <MetricCard icon={CloudRain} label="Climate Fit" value={`${result.climateFitScore}%`} tone="border border-chart-orange/20 bg-chart-orange/10 text-chart-orange" />
                  </div>

                  <div className="grid gap-5 xl:grid-cols-2">
                    <div className="glass rounded-3xl p-4">
                      <h3 className="mb-3 font-display text-lg font-black text-foreground">Nearest Dataset Matches</h3>
                      <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={result.yearlyTrend}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                          <XAxis dataKey="year" stroke="hsl(var(--muted-foreground))" fontSize={11} tickMargin={8} />
                          <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickMargin={8} />
                          <Tooltip contentStyle={{ borderRadius: "14px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
                          <Line type="monotone" dataKey="yield" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 3, fill: "hsl(var(--primary))" }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="glass rounded-3xl p-4">
                      <h3 className="mb-3 font-display text-lg font-black text-foreground">Parameter Influence</h3>
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={result.factorImpact}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                          <XAxis dataKey="factor" stroke="hsl(var(--muted-foreground))" fontSize={11} tickMargin={8} />
                          <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickMargin={8} />
                          <Tooltip contentStyle={{ borderRadius: "14px", border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
                          <Bar dataKey="score" fill="hsl(var(--accent))" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="glass rounded-3xl p-4">
                    <h3 className="mb-3 font-display text-lg font-black text-foreground">Selected Parameters</h3>
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                      <div className="rounded-2xl border border-border/40 bg-card/55 p-3.5">
                        <p className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">Crop Context</p>
                        <p className="mt-1.5 font-display text-xl font-black text-foreground">{form.cropType}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{form.region} - {form.season} - {form.irrigationType}</p>
                      </div>
                      <div className="rounded-2xl border border-border/40 bg-card/55 p-3.5">
                        <p className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">NPK and Soil</p>
                        <p className="mt-1.5 font-display text-xl font-black text-foreground">{form.nitrogen} / {form.phosphorus} / {form.potassium}</p>
                        <p className="mt-1 text-sm text-muted-foreground">pH {form.soilPh} - moisture {form.soilMoisture}% - carbon {form.organicCarbon}</p>
                      </div>
                      <div className="rounded-2xl border border-border/40 bg-card/55 p-3.5">
                        <p className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">Climate and Inputs</p>
                        <p className="mt-1.5 font-display text-xl font-black text-foreground">{form.rainfall} mm - {form.temperature} C</p>
                        <p className="mt-1 text-sm text-muted-foreground">humidity {form.humidity}% - sunlight {form.sunlightHours}h - wind {form.windSpeed}</p>
                      </div>
                    </div>
                    <div className="mt-4 grid gap-3 lg:grid-cols-3">
                      {result.nearestMatches.map((match) => (
                        <div key={`${match.cropType}-${match.region}-${match.distance}`} className="rounded-2xl border border-primary/15 bg-primary/5 px-3.5 py-3 text-sm">
                          <p className="font-semibold text-foreground">{match.cropType} - {match.season}</p>
                          <p className="mt-1 text-muted-foreground">{match.region} - {match.yield} t/ha</p>
                          <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-primary">distance {match.distance}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {!loading && !result && (
                <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel relative flex min-h-[380px] flex-col items-center justify-center overflow-hidden rounded-3xl px-5 text-center">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(96,206,54,0.05),transparent_36%)]" />
                  <div className="relative z-10 mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-border/50 bg-card/60">
                    <ArrowUpRight className="h-9 w-9 text-muted-foreground/55" />
                  </div>
                  <h3 className="relative z-10 font-display text-xl font-black text-foreground">Fill in the parameters and click predict</h3>
                  <p className="relative z-10 mt-2 text-base text-muted-foreground">Results from used-main will appear here</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default YieldPrediction;

