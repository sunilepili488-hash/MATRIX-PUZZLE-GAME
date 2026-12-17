import AnimatedGrid from "@/components/background/AnimatedGrid";
import { cn } from "@/lib/utils";

export default function ScreenShell({ children, className, veil = false, wide = false }) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      <AnimatedGrid veil={veil} />
      <div
        className={cn(
          "relative mx-auto w-full px-4 pb-10 pt-4 sm:px-6 sm:pt-6",
          wide ? "max-w-[1240px]" : "max-w-[1080px]",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
