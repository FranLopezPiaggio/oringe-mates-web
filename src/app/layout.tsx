import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Navbar from '@/features/layout/components/Navbar';
import AnnouncementBar from '@/features/layout/components/AnnouncementBar';
import Footer from '@/features/layout/components/Footer';
import CartDrawer from '@/features/cart/components/CartDrawer';
import WhatsAppFloatingButton from '@/features/layout/components/WhatsAppFloatingButton';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Origen Mates',
  description: 'Mates artesanales de tradición y calidad superior.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`scroll-smooth ${playfair.variable} ${jakarta.variable}`}>
      <body className="bg-bg-warm text-brand-brown font-sans antialiased">
          <AnnouncementBar />
          <Navbar/>
          {children}
          <Footer/>
          <CartDrawer />
          <WhatsAppFloatingButton 
            intent="GENERAL_SUPPORT" 
            data={{ subject: 'atención general y stock' }} 
          />
      </body>
    </html>
  );
}