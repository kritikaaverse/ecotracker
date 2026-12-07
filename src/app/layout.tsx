import type { Metadata } from "next";
import "./globals.css";
import { EcoTrackerProvider } from "@/context/EcoTrackerContext";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "EcoTracker — Measure. Understand. Reduce.",
  description:
    "Industrial carbon accounting and sustainability intelligence platform for Indian SMEs and manufacturers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <EcoTrackerProvider>
          <AppShell>{children}</AppShell>
        </EcoTrackerProvider>
      </body>
    </html>
  );
}
