import type { Metadata } from "next";
import type { ReactNode } from "react";
import { projectConfig } from "@/config/cinematic";
import "../globals.css";

export const metadata: Metadata = {
  title: projectConfig.name,
  robots: { index: false, follow: false },
};

export default function EntryLayout({ children }: { children: ReactNode }) {
  return <html lang="nl"><body>{children}</body></html>;
}
