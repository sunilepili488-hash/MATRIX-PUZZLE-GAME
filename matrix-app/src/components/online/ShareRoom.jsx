import { useState } from "react";
import { Check, Copy, QrCode } from "lucide-react";
import { shareLink } from "@/lib/online";
import { cn } from "@/lib/utils";

/** Room code, invitation link and a scannable QR for the same link. */
export default function ShareRoom({ roomId, code, compact = false, className }) {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const link = shareLink(roomId);
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(link)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={cn("rounded-2xl border-2 border-[#E3DED2] bg-[#F7F5EF] p-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-[#A08FBE]">
            ROOM CODE
          </p>
          <p className="font-display text-[26px] leading-none tracking-[0.22em] text-[#3B2A63]">
            {code || "—"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowQr((v) => !v)}
          aria-label="Show QR code"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-[#8B5CF6] shadow-[0_3px_0_#D8CFEA] transition active:translate-y-[2px]"
        >
          <QrCode className="h-5 w-5" strokeWidth={2.8} />
        </button>
      </div>

      {!compact ? (
        <button
          type="button"
          onClick={copy}
          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-white px-2 py-2 text-[9.5px] font-extrabold uppercase tracking-[0.1em] text-[#6B5A8E] shadow-[0_2px_0_#E0D8CB] transition active:translate-y-[1px]"
        >
          {copied ? <Check className="h-3 w-3" strokeWidth={3} /> : <Copy className="h-3 w-3" strokeWidth={3} />}
          {copied ? "LINK COPIED" : "COPY INVITE LINK"}
        </button>
      ) : null}

      {showQr ? (
        <div className="mt-2 grid place-items-center rounded-xl bg-white p-2">
          <img src={qrSrc} alt={`QR code for room ${code}`} className="h-[160px] w-[160px]" />
          <p className="mt-1 break-all text-center text-[8px] font-bold leading-tight text-[#A08FBE]">
            {link}
          </p>
        </div>
      ) : null}
    </div>
  );
}
