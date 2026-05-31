import { MessageCircle } from "lucide-react";
import { waLink } from "@/lib/cart";

export function WhatsAppFab() {
  return (
    <a
      href={waLink("Hi EmacJr, I need help choosing components.")}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[var(--whatsapp)] text-white shadow-2xl transition-transform hover:scale-110"
    >
      <MessageCircle className="h-7 w-7" />
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[var(--whatsapp)] opacity-30" />
    </a>
  );
}