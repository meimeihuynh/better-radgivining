import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import HeaderTop from "./components/HeaderTop";
import HeaderCategories from "./components/HeaderCategories";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Utdannings- og yrkesrådgiver | Hamar katedralskole",
  description: "Informasjon om utdannings- og yrkesveiledning for elever."
};

export default function RootLayout({ children }) {
  return (
    <html lang="no" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <header>
          <HeaderTop />
          <HeaderCategories />
        </header>
        {children}
      </body>
    </html>
  );
}
