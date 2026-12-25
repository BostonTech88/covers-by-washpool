"use client";

import { useEffect, useRef } from "react";
import WhatsAppLink from "./WhatsAppLink";
import { contactTop } from "@/lib/floating-contact";

export default function FloatingWhatsApp() {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const place = () => {
      frame = 0;
      const node = container.current;
      if (!node) return;
      node.style.removeProperty("transform");
      const rect = node.getBoundingClientRect();
      const viewport = window.visualViewport;
      const viewportTop = viewport?.offsetTop ?? 0;
      const bottom = Math.min(rect.bottom, viewportTop + (viewport?.height ?? innerHeight) - 16);
      const top = bottom - rect.height;
      const obstacles = Array.from(document.querySelectorAll<HTMLElement>(
        "a, button, input, textarea, select, summary, [role=button], [role=status], .price, .photo-caption, .photo-tag",
      )).filter(element => !node.contains(element) && element.getClientRects().length > 0)
        .map(element => element.getBoundingClientRect());
      const safeTop = contactTop({ left: rect.left, right: rect.right, top, bottom }, obstacles, viewportTop);
      node.style.transform = `translateY(${safeTop - rect.top}px)`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(place); };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("scroll", schedule);
    document.addEventListener("focusin", schedule);
    document.addEventListener("toggle", schedule, true);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("scroll", schedule);
      document.removeEventListener("focusin", schedule);
      document.removeEventListener("toggle", schedule, true);
    };
  }, []);

  return (
    <div ref={container} className="floating-whatsapp">
      <WhatsAppLink
        source="floating_contact"
        product="general"
        message="Hola, quiero información sobre las cubiertas para alberca de Covers."
        className="floating-whatsapp-link"
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M21 11.5a9 9 0 0 1-13.4 7.9L3 21l1.6-4.6A9 9 0 1 1 21 11.5Z" />
          <path d="M8 7.5c0 4.5 4 8.5 8.5 8.5l1-2.5-3-1-1 1c-1.5-.7-2.8-2-3.5-3.5l1-1-1-2.5-2 .5Z" />
        </svg>
        <span className="floating-whatsapp-label">Contactar por WhatsApp (abre en una pestaña nueva)</span>
      </WhatsAppLink>
    </div>
  );
}
