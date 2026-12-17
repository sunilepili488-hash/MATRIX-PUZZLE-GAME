import Panel from "@/components/ui-kit/Panel";
import { cn } from "@/lib/utils";

export default function SectionCard({ icon: Icon, title, children, className, right }) {
  return (
    <Panel className={cn("p-4 sm:p-5", className)}>
      <div className="mb-3 flex items-center gap-2">
        {Icon ? <Icon className="h-4 w-4 text-[#8B5CF6]" strokeWidth={3} /> : null}
        <h2 className="font-display text-[15px] tracking-[0.06em] text-[#3B2A63] sm:text-base">
          {title}
        </h2>
        {right ? <div className="ml-auto">{right}</div> : null}
      </div>
      {children}
    </Panel>
  );
}
