import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, AlertTriangle, Camera, Leaf, RefreshCcw, ScanLine, ShieldCheck, Sparkles } from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";

const realisticDiseases = [
  { name: "Potato___Late_blight", confidence: 96.2, severity: "Critical", guidance: "Immediate treatment" },
  { name: "Tomato___Early_blight", confidence: 91.5, severity: "High", guidance: "Priority review" },
  { name: "Corn___Northern_Leaf_Blight", confidence: 88.7, severity: "Medium", guidance: "Monitor progression" },
  { name: "Apple___healthy", confidence: 99.1, severity: "None", guidance: "No intervention" },
];

const severityColor = (severity: string) => {
  if (severity === "Critical") return "text-status-danger";
  if (severity === "High") return "text-status-warning";
  if (severity === "Medium") return "text-status-info";
  return "text-status-success";
};

const leftSignals = [
  { label: "Scan cycle", value: "< 3 sec", icon: Activity },
  { label: "Disease classes", value: "38 models", icon: ShieldCheck },
  { label: "UX state", value: "Operator-ready", icon: Sparkles },
];

const LiveDemoSection = () => {
  const [state, setState] = useState<"idle" | "scanning" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(realisticDiseases[0]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (loadEvent) => setSelectedImage(loadEvent.target?.result as string);
    reader.readAsDataURL(file);
    startSimulation();
  };

  const startSimulation = () => {
    setState("scanning");
    setProgress(0);
    setResult(realisticDiseases[Math.floor(Math.random() * realisticDiseases.length)]);

    let nextProgress = 0;
    const interval = window.setInterval(() => {
      nextProgress += Math.random() * 12 + 5;
      if (nextProgress >= 100) {
        nextProgress = 100;
        window.clearInterval(interval);
        window.setTimeout(() => setState("done"), 420);
      }
      setProgress(nextProgress);
    }, 150);
  };

  const reset = () => {
    setState("idle");
    setProgress(0);
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <section className="relative overflow-hidden border-b border-border bg-background py-16 md:py-24">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(96,206,54,0.05),transparent_60%)] pointer-events-none" />
      <div className="container relative z-10 mx-auto max-w-6xl px-4">
        <div className="grid gap-8 lg:gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <AnimatedSection className="self-start lg:sticky lg:top-24">
            <div className="space-y-6 md:space-y-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-primary">
                Live demo interface
              </div>
              <div>
                <h2 className="text-4xl font-display font-black md:text-5xl text-foreground">
                  An interactive <span className="text-gradient-hero">scan experience</span>
                </h2>
                <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
                  The visual diagnosis module reads like a clean, polished product experience. Notice the sharp state transitions and clear result hierarchy.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {leftSignals.map((item, i) => (
                  <AnimatedSection key={item.label} delay={0.1 + i * 0.1}>
                    <div className="glass rounded-2xl p-5 shadow-card transition-all hover:shadow-glow hover:border-primary/40">
                      <item.icon className="h-6 w-6 text-primary mb-4" />
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{item.label}</p>
                      <p className="mt-1 font-display text-xl font-black text-foreground">{item.value}</p>
                    </div>
                  </AnimatedSection>
                ))}
              </div>

              <div className="glass-panel rounded-2xl p-6 shadow-card">
                <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-5">Why it works</p>
                <div className="space-y-4">
                  <div className="flex items-start gap-4 rounded-xl glass p-4 shadow-sm">
                    <ScanLine className="mt-0.5 h-5 w-5 text-primary shrink-0" />
                    <p className="text-sm leading-relaxed text-muted-foreground">Clearer motion states make the product feel more deliberate and easier to trust.</p>
                  </div>
                  <div className="flex items-start gap-4 rounded-xl glass p-4 shadow-sm">
                    <Leaf className="mt-0.5 h-5 w-5 text-chart-emerald shrink-0" />
                    <p className="text-sm leading-relaxed text-muted-foreground">The scan result now reads as a proper verdict panel instead of a loose demo card.</p>
                  </div>
                  <div className="flex items-start gap-4 rounded-xl glass p-4 shadow-sm">
                    <AlertTriangle className="mt-0.5 h-5 w-5 text-chart-orange shrink-0" />
                    <p className="text-sm leading-relaxed text-muted-foreground">Severity, confidence, and next action cues are grouped for faster interpretation.</p>
                  </div>
                </div>
              </div>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={0.15}>
            <div className="glass-panel relative overflow-hidden rounded-3xl p-5 md:p-8 lg:p-10 shadow-lg">
              
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl glass px-5 py-4 shadow-sm">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Vision pipeline</p>
                  <p className="font-display text-xl font-black text-foreground">CNN disease detection</p>
                </div>
                <div className="rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-primary">
                  Interactive
                </div>
              </div>

              <AnimatePresence mode="wait">
                {state === "idle" && (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    onClick={triggerUpload}
                    className="group relative cursor-pointer overflow-hidden rounded-3xl border-2 border-dashed border-primary/20 bg-card/40 p-8 text-center transition-all duration-300 hover:border-primary/50 hover:bg-card/60 md:p-12 hover:shadow-glow"
                  >
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} ref={fileInputRef} />

                    <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 transition-transform group-hover:scale-110">
                      <Camera className="h-10 w-10 text-primary transition-colors" />
                    </div>
                    <p className="text-2xl font-bold text-foreground">Drop in a plant image</p>
                    <p className="mt-3 text-muted-foreground max-w-md mx-auto">
                      Click to upload and watch the diagnosis flow step through capture, scan, and result presentation.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      <span className="rounded-md bg-muted px-3 py-1.5">Leaf scan</span>
                      <span className="rounded-md bg-muted px-3 py-1.5">Confidence score</span>
                      <span className="rounded-md bg-muted px-3 py-1.5">Severity signal</span>
                    </div>
                  </motion.div>
                )}

                {state === "scanning" && (
                  <motion.div
                    key="scanning"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className="glass relative overflow-hidden rounded-3xl p-8 text-center shadow-md"
                  >
                    <div className="relative z-10">
                      {selectedImage && (
                        <div className="relative mx-auto mb-8 h-56 w-56 overflow-hidden rounded-2xl border border-border shadow-inner">
                          <img src={selectedImage} alt="Scanning" className="h-full w-full object-cover opacity-60" />
                          <motion.div
                            animate={{ y: [0, 224, 0] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                            className="absolute left-0 top-0 h-[2px] w-full bg-primary shadow-[0_4px_12px_rgba(var(--primary),0.8)]"
                          />
                        </div>
                      )}

                      <h3 className="font-display text-2xl font-black text-foreground">Neural network processing</h3>
                      <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">Extracting image features, comparing signatures, and preparing an operator-facing result card.</p>

                      <div className="mx-auto mt-8 h-2 w-full max-w-md overflow-hidden rounded-full bg-muted">
                        <motion.div className="h-full bg-primary" style={{ width: `${progress}%` }} />
                      </div>
                      <p className="mt-3 font-mono text-sm font-semibold text-primary">{Math.round(progress)}% processed</p>

                      <div className="mt-8 grid gap-4 grid-cols-3 max-w-lg mx-auto">
                        {[
                          { label: "Capture quality", value: "Verified" },
                          { label: "Feature scan", value: `${Math.round(progress)}%` },
                          { label: "Result packet", value: progress > 72 ? "Rendering" : "Queued" },
                        ].map((item) => (
                          <div key={item.label} className="rounded-xl border border-border bg-background px-4 py-3 text-left shadow-sm">
                            <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">{item.label}</p>
                            <p className="mt-1 font-semibold text-foreground text-sm">{item.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {state === "done" && (
                  <motion.div
                    key="done"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="glass relative overflow-hidden rounded-3xl p-6 md:p-8 shadow-md"
                  >
                    <div className="relative z-10 flex flex-col gap-8 lg:flex-row">
                      {selectedImage && (
                        <div className="aspect-square w-full shrink-0 overflow-hidden rounded-2xl border border-border shadow-sm lg:w-64">
                          <img src={selectedImage} alt="Analyzed" className="h-full w-full object-cover" />
                        </div>
                      )}

                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                          <span className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest ${result.severity === "None" ? "bg-status-success/15 text-status-success" : result.severity === "Medium" ? "bg-status-info/15 text-status-info" : result.severity === "High" ? "bg-status-warning/15 text-status-warning" : "bg-status-danger/15 text-status-danger"}`}>
                            {result.severity} risk
                          </span>
                          <span className="rounded-full border border-border bg-muted px-4 py-1.5 text-xs font-semibold text-muted-foreground">{result.guidance}</span>
                        </div>

                        <h3 className="break-words border-b border-border pb-5 text-3xl font-extrabold text-foreground mb-6">
                          {result.name.replace(/___/g, " - ").replace(/_/g, " ")}
                        </h3>

                        <div className="mb-6">
                          <div className="mb-3 flex items-end justify-between">
                            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">AI confidence</span>
                            <span className={`font-mono text-2xl font-bold ${severityColor(result.severity)}`}>{result.confidence}%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-muted">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${result.confidence}%` }}
                              transition={{ duration: 1.2, ease: "circOut" }}
                              className={`h-full ${result.severity === "None" ? "bg-status-success" : result.severity === "Medium" ? "bg-status-info" : result.severity === "High" ? "bg-status-warning" : "bg-status-danger"}`}
                            />
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3 mb-8">
                          {[
                            { label: "Severity", value: result.severity },
                            { label: "Guidance", value: result.guidance },
                            { label: "Status", value: result.severity === "None" ? "Healthy" : "Needs review" },
                          ].map((item) => (
                            <div key={item.label} className="rounded-xl border border-border bg-background px-4 py-3 shadow-sm">
                              <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">{item.label}</p>
                              <p className="mt-1 font-semibold text-foreground">{item.value}</p>
                            </div>
                          ))}
                        </div>

                        <button
                          onClick={reset}
                          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-primary text-primary font-bold transition-all hover:bg-primary hover:text-primary-foreground shadow-sm"
                        >
                          <RefreshCcw className="h-5 w-5" /> Run another scan
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
};

export default LiveDemoSection;
