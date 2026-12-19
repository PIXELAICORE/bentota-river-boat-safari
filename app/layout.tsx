import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';
import { ChatWidget } from '@/components/ChatWidget';

export const metadata: Metadata = {
  title: 'Bentota River Boat Safari — Mangrove & Wildlife Expeditions, Sri Lanka',
  description:
    'Guided mangrove boat expeditions, wildlife observation, and Ceylon cinnamon island tours along the Bentota River in southern Sri Lanka.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#F8FAF9] text-[#111D19] antialiased selection:bg-[#0F5C4D] selection:text-white">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppFloat />
        <ChatWidget />
      </body>
    </html>
  );
}
