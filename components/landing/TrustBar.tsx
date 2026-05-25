import { Shield, Globe, CreditCard, Download } from "lucide-react";

const items = [
  { icon: Shield,     label: "GDPR skladno"   },
  { icon: Globe,      label: "Podatki v EU"    },
  { icon: CreditCard, label: "Vse SLO banke"   },
  { icon: Download,   label: "Izvoz kadarkoli" },
];

export default function TrustBar() {
  return (
    <div className="bg-white border-y border-[#e2e8f0]">
      <div className="max-w-[1120px] mx-auto px-6 py-4">
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {items.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2">
              <Icon size={16} className="text-[#16a34a] shrink-0" />
              <span className="text-[13px] font-medium text-[#475569]">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
