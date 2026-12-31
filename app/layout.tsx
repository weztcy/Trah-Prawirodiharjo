import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trah Prawirodiharjo",
  description: "Arsip silsilah keluarga digital untuk merawat akar dan menyambung generasi.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body><div className="site-shell">{children}</div></body></html>;
}

