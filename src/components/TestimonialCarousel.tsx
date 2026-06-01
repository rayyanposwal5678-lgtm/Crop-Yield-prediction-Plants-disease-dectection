import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";

const testimonials = [
  {
    name: "Rajesh Patel",
    role: "Wheat Farmer, Punjab",
    quote: "AgroVision AI increased my yield prediction accuracy by 40%. I can now plan my harvest and sales months in advance.",
    avatar: "RP",
  },
  {
    name: "Maria Santos",
    role: "Vineyard Owner, California",
    quote: "The disease detection caught early blight on my vines before it spread. Saved an entire season's harvest worth $200K.",
    avatar: "MS",
  },
  {
    name: "Chen Wei",
    role: "Rice Farmer, Guangdong",
    quote: "The dashboard analytics help me understand weather patterns and optimize my irrigation. My water usage dropped 30%.",
    avatar: "CW",
  },
  {
    name: "Amara Okafor",
    role: "Agri-Cooperative Lead, Nigeria",
    quote: "We deployed AgroVision across 500 farms. Disease detection response time went from weeks to minutes.",
    avatar: "AO",
  },
];

const TestimonialCarousel = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrent((p) => (p + 1) % testimonials.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const t = testimonials[current];

  return (
    <div className="relative max-w-3xl mx-auto">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.4 }}
          className="glass rounded-2xl p-8 md:p-12 text-center"
        >
          <Quote className="w-10 h-10 text-primary/30 mx-auto mb-6" />
          <p className="text-lg md:text-xl text-foreground leading-relaxed mb-8 font-body italic">
            "{t.quote}"
          </p>
          <div className="flex items-center justify-center gap-4">
            <div className="w-12 h-12 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-display font-bold text-sm">
              {t.avatar}
            </div>
            <div className="text-left">
              <p className="font-display font-semibold text-foreground">{t.name}</p>
              <p className="text-sm text-muted-foreground">{t.role}</p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-center gap-4 mt-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCurrent((p) => (p - 1 + testimonials.length) % testimonials.length)}
          className="rounded-full"
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div className="flex gap-2">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${i === current ? "bg-primary w-8" : "bg-muted-foreground/30"
                }`}
            />
          ))}
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCurrent((p) => (p + 1) % testimonials.length)}
          className="rounded-full"
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
};

export default TestimonialCarousel;
