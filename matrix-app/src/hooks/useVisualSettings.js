import { useEffect, useState } from "react";
import { detectProfile, getVisualSettings, subscribeVisual } from "@/lib/visualSettings";

/**
 * Current device profile plus the settings for every profile. The active set is
 * re-picked whenever the viewport crosses a device boundary.
 */
export default function useVisualSettings() {
  const [settings, setSettings] = useState(() => getVisualSettings());
  const [profile, setProfile] = useState("desktop");

  useEffect(() => {
    setSettings(getVisualSettings());
    const sync = () => setProfile(detectProfile());
    sync();
    window.addEventListener("resize", sync);
    window.addEventListener("orientationchange", sync);
    const unsubscribe = subscribeVisual(setSettings);
    return () => {
      window.removeEventListener("resize", sync);
      window.removeEventListener("orientationchange", sync);
      unsubscribe();
    };
  }, []);

  return { settings, profile, active: settings[profile] ?? settings.desktop };
}
