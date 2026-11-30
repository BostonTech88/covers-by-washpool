"use client";
import type { ReactNode, MouseEvent } from "react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackWhatsAppClick } from "@/lib/analytics";

export default function WhatsAppLink({
  children,
  message = "Hola, me interesa una cubierta térmica a medida para mi alberca.",
  source,
  className = "button button-secondary",
  product = "termica",
}: {
  children: ReactNode;
  message?: string;
  source: string;
  className?: string;
  product?: "termica" | "seguridad" | "general";
}) {
  function open(event: MouseEvent<HTMLAnchorElement>) {
    if (event.type === "auxclick" && event.button !== 1) return;
    event.preventDefault();
    // Keep customer data out of DOM URLs read by automatic click tracking.
    window.open(buildWhatsAppUrl(message), "_blank", "noopener,noreferrer");
    trackWhatsAppClick(product, source);
  }
  return (
    <a
      href={buildWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={open}
      onAuxClick={open}
    >
      {children}
    </a>
  );
}
