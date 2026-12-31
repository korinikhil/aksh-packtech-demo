import type { Metadata } from "next";
import "./globals.css";
import { company } from "@/lib/site";
import SmoothScroll from "@/components/SmoothScroll";
import Motion from "@/components/Motion";
import Mascot from "@/components/Mascot";

export const metadata: Metadata = {
  title: `${company.name} | Packaging machines made in ${company.city}`,
  description:
    "Form fill seal machines, multihead weighers, pouch packing, liquid filling and end-of-line machines. Built, installed and serviced from Ahmedabad.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="antialiased">
      <body>
        <SmoothScroll />
        <Motion />
        {/* Opti, the box robot. Delete this one line to remove him from every page. */}
        <Mascot />
        {children}
      </body>
    </html>
  );
}