import { startTransition, useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import heroImage from "../assets/hero-farm.jpg";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Camera, CheckCircle2, Database, Leaf, Shield, Sparkles, Upload, X } from "lucide-react";
import { toast } from "sonner";

import AnimatedSection from "@/components/AnimatedSection";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchDiseaseOptions, predictDisease, type DiseaseOptionsResponse, type DiseasePredictionResponse } from "@/lib/api";

const DiseaseDetection = () => {
  const [options, setOptions] = useState<DiseaseOptionsResponse | null>(null);
  const [scope, setScope] = useState("auto");
  const [cropHint, setCropHint] = useState("auto");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<DiseasePredictionResponse | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const uploadRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;

    const loadOptions = async () => {
      try {
        const response = await fetchDiseaseOptions();
        if (!cancelled) {
          setOptions(response);
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : "Unable to load disease model.");
        }
      }
    };

    void loadOptions();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
  }, [previewUrl]);


  const reset = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setResult(null);
    setAnalyzing(false);
    setProgress(0);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const analyzeFile = useCallback(async (file: File) => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setResult(null);
    setAnalyzing(true);
    setProgress(9);

    window.setTimeout(() => {
      uploadRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);

    const progressTimer = window.setInterval(() => {
      setProgress((current) => Math.min(current + Math.random() * 12, 94));
    }, 180);

    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("scope", scope);
      if (cropHint !== "auto") {
        formData.append("cropHint", cropHint);
      }

      const prediction = await predictDisease(formData);
      window.clearInterval(progressTimer);
      setProgress(100);
      startTransition(() => {
        setResult(prediction);
      });

      window.setTimeout(() => {
        setAnalyzing(false);
        setProgress(0);
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 220);
    } catch (error) {
      window.clearInterval(progressTimer);
      setAnalyzing(false);
      setProgress(0);
      toast.error(error instanceof Error ? error.message : "Disease detection failed.");
    }
  }, [cropHint, previewUrl, scope]);

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const items = Array.from(event.clipboardData?.items ?? []);
      const imageItem = items.find((item) => item.type.startsWith("image/"));
      const file = imageItem?.getAsFile();

      if (!file) {
        return;
      }

      event.preventDefault();
      toast.success("Pasted image loaded.");
      void analyzeFile(file);
    };

    window.addEventListener("paste", handlePaste);
    return () => {
      window.removeEventListener("paste", handlePaste);
    };
  }, [analyzeFile]);

  const handleDrop = useCallback((event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      void analyzeFile(file);
    }
  }, [analyzeFile]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      void analyzeFile(file);
    }
  };

  const severityTone = (severity: DiseasePredictionResponse["severity"]) => {
    if (severity === "High") {
      return "text-destructive border-destructive/30 bg-destructive/10";
    }
    if (severity === "Medium") {
      return "text-chart-orange border-chart-orange/30 bg-chart-orange/10";
    }
    return "text-primary border-primary/30 bg-primary/10";
  };

  return (
    <div className="min-h-screen bg-background pb-10 pt-28 md:pt-32 relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        <AnimatedSection className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/8 border border-primary/15 text-primary text-[10px] font-semibold uppercase tracking-wider mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            Main dataset classifier
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-2 tracking-tight">
            Plant <span className="text-gradient-hero">Disease Detection</span>
          </h1>
          <p className="text-muted-foreground text-sm max-w-2xl mx-auto font-body leading-relaxed">
            Upload a plant image to match it against the train2 disease reference set. Pick the crop first for faster, stronger results.
          </p>
        </AnimatedSection>

        <div className="grid lg:grid-cols-5 gap-5">
          <AnimatedSection delay={0.1} className="lg:col-span-2">
            <div ref={uploadRef} className="glass-panel rounded-3xl p-4 h-full flex flex-col gap-4 relative overflow-hidden">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display font-bold text-lg flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-primary/10 border border-primary/15"><Camera className="w-4 h-4 text-primary" /></div>
                  Upload Leaf Image
                </h3>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-[12px] font-semibold text-foreground">Model Scope</label>
                  <Select value={scope} onValueChange={setScope}>
                    <SelectTrigger className="h-10 rounded-2xl border-white/25 bg-background/70 px-3.5 text-sm shadow-card">
                      <SelectValue placeholder="Select model" />
                    </SelectTrigger>
                    <SelectContent>
                      {(options?.scopes ?? [{ value: "auto", label: "Auto" }]).map((item) => (
                        <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-[12px] font-semibold text-foreground">Crop Context</label>
                  <Select value={cropHint} onValueChange={setCropHint}>
                    <SelectTrigger className="h-10 rounded-2xl border-white/25 bg-background/70 px-3.5 text-sm shadow-card">
                      <SelectValue placeholder="Any crop" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Any crop</SelectItem>
                      {(options?.crops ?? []).map((item) => (
                        <SelectItem key={item} value={item}>{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {!previewUrl ? (
                <label
                  onDragOver={(event) => { event.preventDefault(); setDragActive(true); }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  className={`flex-1 min-h-[260px] rounded-2xl border-2 border-dashed p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 ${dragActive ? "border-primary bg-primary/10 shadow-glow" : "border-border bg-background/30 hover:border-primary/40 hover:bg-primary/5"}`}
                >
                  <img src={heroImage} alt="Upload placeholder" className="absolute inset-0 h-full w-full object-cover opacity-[0.04] pointer-events-none" />
                  <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                  <div className="relative z-10 rounded-2xl bg-card/80 border border-border/50 p-5 mb-4 shadow-card">
                    <Upload className="w-10 h-10 text-primary/70" />
                  </div>
                  <p className="relative z-10 text-foreground font-display text-lg mb-1">Drop, paste, or click to browse</p>
                  <p className="relative z-10 text-muted-foreground text-sm max-w-xs">
                    PNG, JPG, or WEBP up to 10MB. Clear close-up leaf photos work best. Choosing Crop Context improves speed and accuracy.
                  </p>
                </label>
              ) : (
                <div className="relative rounded-2xl overflow-hidden min-h-[260px] border border-border/40 bg-card/30">
                  <img src={previewUrl} alt="Uploaded preview" className="w-full h-full object-cover absolute inset-0" />
                  <div className={`absolute inset-0 ${analyzing ? "bg-black/45" : "bg-black/20"}`} />

                  {analyzing && (
                    <motion.div
                      className="absolute left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_18px_rgba(45,122,79,0.45)]"
                      animate={{ top: ["0%", "96%", "0%"] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
                    />
                  )}

                  {!analyzing && (
                    <button onClick={reset} className="absolute top-4 right-4 rounded-xl bg-card/85 border border-border/50 p-3 text-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors z-20">
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              )}

              <div className="rounded-xl border border-border/50 bg-card/60 px-4 py-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-2 text-foreground font-semibold mb-1">
                  <Database className="w-4 h-4 text-primary" />
                  {options ? `${options.metrics.length} trained model loaded` : "Loading model metadata..."}
                </div>
                {options?.metrics[0] && (
                  <p>
                    Validation accuracy: {options.metrics[0].accuracy.toFixed(1)}% across {options.metrics[0].classes} classes
                  </p>
                )}
              </div>

              {analyzing && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-border/50 bg-card/80 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-primary">
                    <span>Scanning image</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="h-1.5 bg-primary/10" />
                  <div className="space-y-1.5 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-primary" /> Pre-processing uploaded image</div>
                    <div className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-primary" /> Matching against indexed dataset files</div>
                    <div className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-primary" /> Preparing crop-specific guidance</div>
                  </div>
                </motion.div>
              )}
            </div>
          </AnimatedSection>

          <div className="lg:col-span-3" ref={resultRef}>
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div key="result" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-5">
                  <div className="glass rounded-3xl p-5 relative overflow-hidden">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-primary mb-3">
                          {result.sourceModel}
                        </div>
                        <h3 className="font-display font-bold text-2xl text-foreground mb-2">{result.displayLabel}</h3>
                        <div className="flex flex-wrap gap-2">
                          <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs uppercase tracking-[0.18em] ${severityTone(result.severity)}`}>
                            <Shield className="w-3.5 h-3.5" /> Severity {result.severity}
                          </div>
                          <div className="inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/50 px-3 py-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                            {result.crop} - {result.condition}
                          </div>
                        </div>
                      </div>
                      <div className="text-left md:text-right">
                        <div className="text-4xl font-display font-black text-gradient-hero">{result.confidence}%</div>
                        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">confidence</p>
                        <p className="mt-2 text-xs text-muted-foreground">model accuracy {result.sourceAccuracy}%</p>
                      </div>
                    </div>

                    <div className="w-full h-2 rounded-full border border-border/50 bg-card mt-5 overflow-hidden">
                      <div className="h-full gradient-hero rounded-full transition-all duration-500" style={{ width: `${result.confidence}%` }} />
                    </div>

                    {result.description ? (<p className="mt-4 text-sm leading-relaxed text-muted-foreground">{result.description}</p>) : null}

                    <div className="mt-4 flex flex-wrap gap-2">
                      {result.topMatches.map((item) => (
                        <div key={item.label} className="rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 text-xs text-foreground">
                          {item.label} - {item.confidence}%
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="glass rounded-[24px] p-4">
                      <h3 className="font-display font-bold text-base flex items-center gap-2 mb-4">
                        <CheckCircle2 className="w-4 h-4 text-primary" /> Recommended Actions
                      </h3>
                      <ul className="space-y-2">
                        {result.treatments.map((item) => (
                          <li key={item} className="rounded-xl border border-border/40 bg-card/45 px-4 py-3 text-sm text-foreground leading-relaxed">{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="glass rounded-[24px] p-4">
                      <h3 className="font-display font-bold text-base flex items-center gap-2 mb-4">
                        <Leaf className="w-4 h-4 text-accent" /> Prevention Tips
                      </h3>
                      <ul className="space-y-2">
                        {result.prevention.map((item) => (
                          <li key={item} className="rounded-xl border border-border/40 bg-card/45 px-4 py-3 text-sm text-foreground leading-relaxed">{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="glass rounded-[24px] p-4">
                    <h3 className="font-display font-bold text-base mb-3">Dataset Evidence</h3>
                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="rounded-2xl border border-border/40 bg-card/45 px-4 py-3">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Crop</p>
                        <p className="mt-1 font-display text-xl font-black text-foreground">{result.crop}</p>
                      </div>
                      <div className="rounded-2xl border border-border/40 bg-card/45 px-4 py-3">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Training Images</p>
                        <p className="mt-1 font-display text-xl font-black text-foreground">{result.trainingImages}</p>
                      </div>
                      <div className="rounded-2xl border border-border/40 bg-card/45 px-4 py-3">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Validation Images</p>
                        <p className="mt-1 font-display text-xl font-black text-foreground">{result.validationImages}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center min-h-[400px] glass rounded-3xl relative overflow-hidden text-center px-5">
                  <img src={heroImage} alt="Disease placeholder" className="absolute inset-0 w-full h-full object-cover opacity-[0.04] pointer-events-none" />
                  <div className="relative z-10 w-16 h-16 rounded-2xl bg-primary/8 border border-primary/10 flex items-center justify-center mb-4">
                    <AlertTriangle className="w-8 h-8 text-primary/60" />
                  </div>
                  <p className="relative z-10 text-foreground font-display text-xl mb-2">Awaiting upload</p>
                  <p className="relative z-10 text-muted-foreground max-w-lg text-sm leading-relaxed">
                    Upload a plant image to run the backend model on used-main only.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiseaseDetection;





