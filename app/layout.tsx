import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Donezo", template: "%s · Donezo" },
  description: "A tiny Shoo-authenticated todo app running on Kubernetes.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
