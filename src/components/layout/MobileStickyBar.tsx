import Link from "next/link";
import { Phone, MessageCircle, PhoneCall } from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildBusinessWhatsAppLink } from "@/lib/whatsapp";

export function MobileStickyBar() {
  const whatsappUrl = buildBusinessWhatsAppLink(
    "Hi LapyCare, I need help with a laptop repair / enquiry."
  );

  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-ink-200 bg-white/95 px-3 py-2 backdrop-blur-md md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
        <a
          href={`tel:${siteConfig.phone}`}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-ink-200 bg-white px-2 text-xs font-semibold text-ink-900 transition-all hover:bg-ink-50 active:scale-[0.98]"
        >
          <Phone className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
          <span>Call</span>
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-2 text-xs font-semibold text-white transition-all hover:bg-brand-700 active:scale-[0.98]"
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
        <Link
          href="/free-consultation"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-2 text-xs font-semibold text-brand-700 transition-all hover:bg-brand-100 active:scale-[0.98]"
        >
          <PhoneCall className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Free Consult</span>
        </Link>
      </div>
    </div>
  );
}
