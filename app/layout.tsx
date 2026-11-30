import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Covers by Washpool",
  description:
    "Cubiertas térmicas a medida para albercas. Reduce la evaporación y conserva el calor. Consulta disponibilidad y costo de entrega por WhatsApp.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-MX">
      <body>
        {children}
        <Script id="google-tag-config" strategy="afterInteractive">
          {`
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-LT5KHNV64F');
  gtag('config', 'AW-18207597682');
`}
        </Script>
        <Script
          id="google-tag-loader"
          src="https://www.googletagmanager.com/gtag/js?id=G-LT5KHNV64F"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
