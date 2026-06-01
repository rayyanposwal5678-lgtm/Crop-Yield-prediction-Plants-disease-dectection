import { Link } from "react-router-dom";
import { ArrowLeft, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => (
  <div className="flex min-h-screen items-center justify-center bg-background px-4 pt-28 md:pt-32">
    <div className="glass-panel rounded-3xl p-10 md:p-14 text-center max-w-lg mx-auto relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(96,206,54,0.06),transparent_60%)] pointer-events-none" />
      <div className="relative z-10">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-primary/20 bg-primary/10">
          <Sprout className="h-8 w-8 text-primary" />
        </div>
        <h1 className="font-display text-6xl font-black text-gradient-hero mb-3">404</h1>
        <p className="text-xl font-display font-black text-foreground mb-2">Page not found</p>
        <p className="text-sm text-muted-foreground mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Button asChild className="h-12 rounded-full px-8 text-sm font-semibold shadow-lg gradient-hero text-primary-foreground">
          <Link to="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Return to Home
          </Link>
        </Button>
      </div>
    </div>
  </div>
);

export default NotFound;
