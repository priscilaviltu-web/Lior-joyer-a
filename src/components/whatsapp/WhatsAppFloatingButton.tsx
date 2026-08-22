"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppLink, CUSTOM_ORDER_MESSAGE } from "@/lib/whatsapp";

export default function WhatsAppFloatingButton({ phone }: { phone: string }) {
  return (
    <a
      href={buildWhatsAppLink(phone, CUSTOM_ORDER_MESSAGE)}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#25D366] py-3.5 pl-3.5 pr-4 text-white shadow-lg transition hover:brightness-105 active:scale-95 sm:bottom-7 sm:right-7"
      style={{ animation: "pulse-ring 2.2s cubic-bezier(0.4,0,0.6,1) infinite" }}
      aria-label="Pedido personalizado y atención por WhatsApp"
    >
      <MessageCircle size={22} />
      <span className="hidden text-sm font-semibold sm:inline">Pedido personalizado</span>
    </a>
  );
}
