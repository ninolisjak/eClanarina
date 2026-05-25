import Link from "next/link";
import { Rocket } from "lucide-react";

export default function PilotBanner() {
  return (
    <div className="text-white text-center py-2.5 px-4 text-[13px] font-medium flex items-center justify-center gap-2 flex-wrap" style={{ background: "#15803d" }}>
      <Rocket size={14} className="shrink-0 opacity-80" />
      <span>
        <strong>Pilot program:</strong> 1 mesec neomejenega dostopa brezplačno za nove klube.{" "}
        <Link href="/registracija" className="underline underline-offset-2 hover:no-underline opacity-90 hover:opacity-100">
          Pridruži se →
        </Link>
      </span>
    </div>
  );
}
