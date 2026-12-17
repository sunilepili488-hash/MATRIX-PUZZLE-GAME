import { ArrowLeft } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";

export default function ScreenHeader({ title, subtitle, backTo, right, onBack }) {
  const navigate = useNavigate();

  const goBack = () => {
    if (onBack) return onBack();
    if (backTo) return navigate({ to: backTo });
    if (typeof window !== "undefined" && window.history.length > 1) {
      window.history.back();
      return;
    }
    navigate({ to: "/" });
  };

  return (
    <div className="flex items-start gap-2.5 sm:gap-4">
      <button
        type="button"
        onClick={goBack}
        aria-label="Go back"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-[#3B2A63] shadow-[0_10px_22px_-16px_rgba(60,30,90,0.8)] transition active:scale-95 hover:bg-[#FBF6FF] sm:h-14 sm:w-14"
      >
        <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1 pt-0.5">
        <h1 className="break-words font-display text-[19px] leading-[1.06] tracking-wide text-[#3B2A63] sm:text-[26px] lg:text-[34px]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 break-words text-[9.5px] font-extrabold uppercase leading-snug tracking-[0.18em] text-[#5C4A7C]/80 sm:text-[12px] sm:tracking-[0.22em]">
            {subtitle}
          </p>
        ) : null}
      </div>

      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  );
}
