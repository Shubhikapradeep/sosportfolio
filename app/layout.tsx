import type { Metadata } from "next";
import "./globals.css";
import CustomCursor from "@/components/CustomCursor";
import AmbientAudio from "@/components/AmbientAudio";
import MotionProvider from "@/components/MotionProvider";

export const metadata: Metadata = {
  metadataBase: new URL("https://sosportfolio.vercel.app"),
  title: "Shubhika Pradeep | Portfolio",
  description: "AI systems and digital experiences from somewhere deep.",
  openGraph: {
    title: "Shubhika Pradeep | Portfolio",
    description: "AI systems and digital experiences from somewhere deep.",
    url: "/",
    siteName: "Shubhika Pradeep",
    type: "website",
    images: [{ url: "/character.png", alt: "Shubhika Pradeep portfolio" }],
  },
  twitter: {
    card: "summary",
    title: "Shubhika Pradeep | Portfolio",
    description: "AI systems and digital experiences from somewhere deep.",
    images: ["/character.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <MotionProvider>
          <CustomCursor />
          <AmbientAudio />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
