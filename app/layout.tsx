import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import NavLink from "@/components/NavLink";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RevisionOS — Manuscript Revision Tracker",
  description: "Track and manage IEEE ToG manuscript revisions for ToG-2025-0068",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="flex h-screen" style={{ background: 'var(--background)' }}>
          {/* Dark Sidebar */}
          <aside className="w-60 flex flex-col shrink-0" style={{ background: 'var(--sidebar-bg)', borderRight: '1px solid var(--sidebar-border)' }}>
            <div className="p-6 pb-8">
              <h1 className="text-lg font-bold tracking-widest" style={{ color: '#ffffff' }}>
                REVISION<span style={{ color: '#a5b4fc' }}>OS</span>
              </h1>
              <p className="text-[10px] mt-1" style={{ color: 'var(--sidebar-text-muted)' }}>Manuscript Tracker</p>
            </div>
            
            <nav className="flex-1 px-3 space-y-1">
              <NavLink href="/dashboard" label="Dashboard" />
              <NavLink href="/checklist" label="Checklist" />
              <NavLink href="/add" label="+ Add Item" />
            </nav>
            
            <div className="p-4 mx-3 mb-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.05)' }}>
              <p className="text-[11px] font-mono font-medium" style={{ color: 'var(--sidebar-text)' }}>ToG-2025-0068</p>
              <p className="text-[10px] font-mono mt-0.5" style={{ color: 'var(--sidebar-text-muted)' }}>Due Mar 31, 2026</p>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 overflow-auto" style={{ background: 'var(--background)', color: 'var(--foreground)' }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
