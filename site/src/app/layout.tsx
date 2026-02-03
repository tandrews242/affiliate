import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "MyBuyerAdvocate – Practical, no-BS consumer guides",
  description:
    "We test, compare, and explain products the way a knowledgeable friend would — transparent about tradeoffs, not pay-to-play rankings.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <nav>
            <Link href="/">MyBuyerAdvocate</Link>
            <Link href="/guides">Guides</Link>
            <Link href="/methodology">How we recommend</Link>
          </nav>
        </header>
        <main className="site-main">{children}</main>
        <footer className="site-footer">
          <p>
            <Link href="/methodology">Our methodology</Link> · We use affiliate
            links; we never let sponsors control rankings. See our{" "}
            <Link href="/methodology">disclosure</Link>.
          </p>
        </footer>
      </body>
    </html>
  );
}
