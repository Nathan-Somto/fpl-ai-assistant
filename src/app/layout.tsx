import type { Metadata } from "next";
import { Archivo, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers";
import { ClerkProvider } from "@clerk/nextjs";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});



export const metadata: Metadata = {
  title: "FPL Assist",
  description: "Your intelligent Fantasy Premier League companion",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <html lang="en" className="dark">
        <body
          className={`${archivo.variable} ${plexSans.variable} ${plexMono.variable} font-sans antialiased`}
        >
          <ClerkProvider>
         <Providers>

            {children}
         </Providers>
          </ClerkProvider>
         
        </body>
      </html>
  );
}
