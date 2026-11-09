import type { Metadata } from "next";
import "./globals.css";
import "./underwater.css";
import "./modern.css";

export const metadata: Metadata = {
  title: "Ali Hasyimi Assegaf - Software, intelligence & everything between",
  description: "Full-Stack Developer & AI/ML Engineer. Explore Ali Hasyimi Assegaf’s work in web applications, machine learning, and embedded systems.",
  openGraph: { title: "Ali Hasyimi Assegaf - Portfolio", description: "Building useful things. From interface to intelligence.", type: "website" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
