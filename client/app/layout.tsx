import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FabLab Manager - Gestión de Laboratorios Universitarios",
  description: "Plataforma integrada para la reserva de módulos, equipos y control de inventarios del Fabrication Laboratory (Fab Lab) de la Universidad.",
  keywords: ["FabLab", "Laboratorio Universitario", "Reserva de Equipos", "Impresión 3D", "Innovación", "Electrónica"],
  openGraph: {
    title: "FabLab Manager",
    description: "Plataforma de gestión y reservas para laboratorios universitarios.",
    url: "https://fablab-manager.universidad.edu.pe",
    siteName: "FabLab Manager",
    locale: "es_PE",
    type: "website",
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "EducationalOrganization",
              "name": "FabLab Manager",
              "url": "https://fablab-manager.universidad.edu.pe",
              "logo": "https://fablab-manager.universidad.edu.pe/logo_continental.png",
              "description": "Plataforma integrada para la reserva de módulos, equipos y control de inventarios del Fabrication Laboratory (Fab Lab)."
            })
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
