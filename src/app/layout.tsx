import type { Metadata } from "next";
import Link from "next/link";
import { ApiErrorNotice } from "@/components/api-error-notice";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coffee Delicious",
  description: "Fresh coffee, bakery and neighbourhood hospitality in Kigali, Rwanda.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="site-nav">
            <Link href="/" className="brand"><span className="brand-mark">C<span>D</span></span><span>COFFEE<small>DELICIOUS</small></span></Link>
            <nav aria-label="Main navigation">
              <Link href="/menu">Menu</Link>
              <Link href="/about">Our story</Link>
              <Link href="/reserve">Reservations</Link>
              <Link href="/contact">Contact</Link>
            </nav>
            <Link href="/admin/login" className="admin-link">Staff login</Link>
          </div>
        </header>
        <ApiErrorNotice />
        {children}
        <footer className="site-footer">
          <div><b>COFFEE DELICIOUS</b><span>Good coffee. Good company.</span></div>
          <p>KG 7 Avenue, Kacyiru · Kigali, Rwanda<br />Daily, 7:00am–5:00pm</p>
          <div className="footer-links"><Link href="/menu">Menu</Link><Link href="/reserve">Book a table</Link><Link href="/contact">Get in touch</Link></div>
          <div className="w-full border-t border-white/15 pt-4 text-center text-xs text-[#bba78e]">
            <p>Copyright © 2024 Coffe Delicious. All rights reserved.</p>
            <p>Website developed by Robica systems</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
