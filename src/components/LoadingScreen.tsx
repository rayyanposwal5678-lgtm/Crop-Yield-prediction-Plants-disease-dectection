import { motion, AnimatePresence } from "framer-motion";
import { Sprout } from "lucide-react";

interface Props {
  loading: boolean;
}

const LoadingScreen = ({ loading }: Props) => (
  <AnimatePresence>
    {loading && (
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background"
      >
        {/* Subtle background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/3 via-transparent to-accent/3 pointer-events-none" />

        {/* Logo pulse */}
        <motion.div
          animate={{
            scale: [1, 1.08, 1],
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="relative z-10 w-16 h-16 rounded-2xl bg-primary/10 border border-primary/15 flex items-center justify-center"
        >
          <Sprout className="w-8 h-8 text-primary" />
        </motion.div>

        {/* Progress bar */}
        <div className="relative z-10 mt-8 w-32 h-1 bg-border/50 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
            className="h-full bg-primary rounded-full"
          />
        </div>

        {/* Text */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-5 text-sm text-muted-foreground font-body relative z-10"
        >
          Loading AgroVision AI
        </motion.p>
      </motion.div>
    )}
  </AnimatePresence>
);

export default LoadingScreen;
