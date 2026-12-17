import { useEffect, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Settings } from "lucide-react";
import { playSound } from "@/lib/audio";

const WINDOW_MS = 900;
const IDLE_MS = 420;

/**
 * Normal settings entry point, plus a hidden one: five taps in a row open the
 * visual settings screen. A single tap still goes to the normal settings page —
 * it just waits out the tap window first.
 */
export default function SecretSettingsButton({ className }) {
  const navigate = useNavigate();
  const countRef = useRef(0);
  const lastRef = useRef(0);
  const timerRef = useRef(null);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const tap = () => {
    const now = Date.now();
    if (now - lastRef.current > WINDOW_MS) countRef.current = 0;
    lastRef.current = now;
    countRef.current += 1;
    window.clearTimeout(timerRef.current);

    if (countRef.current >= 5) {
      countRef.current = 0;
      playSound("success");
      navigate({ to: "/visual-settings" });
      return;
    }

    timerRef.current = window.setTimeout(() => {
      if (countRef.current > 0 && countRef.current < 5) navigate({ to: "/settings" });
      countRef.current = 0;
    }, IDLE_MS);
  };

  return (
    <button
      type="button"
      onClick={tap}
      aria-label="Settings"
      className={className}
    >
      <Settings className="h-5 w-5" strokeWidth={2.6} />
    </button>
  );
}
