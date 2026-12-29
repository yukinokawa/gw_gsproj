import "@fontsource/gowun-batang/700.css";
import "@fontsource-variable/noto-sans-kr";
import "@fontsource/nanum-gothic-coding/latin-700.css";
import "./globals.css";
import { c } from "./copy";
export const metadata = { title: c.title, description: c.desc };
export const viewport = { themeColor: "#F3EAD7", colorScheme: "light" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className="bg-background">
      <body className="font-sans">{children}</body>
    </html>
  );
}
