import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import "./demo/workspace.css";
import "./platform.css";
import { DemoProvider } from "@/components/demo-state";
export const metadata: Metadata = {
  title: "SYNAPSE — Bridging Engineering Academia & Industry",
  description:
    "Discover how Pakistani manufacturers, engineering departments and student teams collaborate on industry projects. Interactive demo.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={GeistSans.variable + " " + GeistMono.variable}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <DemoProvider>{children}</DemoProvider>
      </body>
    </html>
  );
}
