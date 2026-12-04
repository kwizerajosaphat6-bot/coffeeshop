import type { Metadata } from "next";
import Link from "next/link";
import { ApiErrorNotice } from "@/components/api-error-notice";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ember & Oak Coffee House",
  description: "Small-batch coffee, fresh bakery and neighbourhood hospitality in Portland, Oregon.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="site-nav">
            <Link href="/" className="brand"><span className="brand-mark">E<span>&amp;</span>O</span><span>EMBER <i>&amp;</i> OAK<small>COFFEE HOUSE</small></span></Link>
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
          <div><b>EMBER &amp; OAK</b><span>Good coffee. Good company.</span></div>
          <p>128 Maplewood Avenue · Portland, OR 97205<br />Daily, 7:00am–5:00pm · (503) 555-0147</p>
          <div className="footer-links"><Link href="/menu">Menu</Link><Link href="/reserve">Book a table</Link><Link href="/contact">Get in touch</Link></div>
        </footer>
      </body>
    </html>
  );
}
