import AnnouncementBar from '@/features/layout/components/AnnouncementBar';
import Navbar from '@/features/layout/components/Navbar';
import Footer from '@/features/layout/components/Footer';
import CartDrawer from '@/features/cart/components/CartDrawer';
import WhatsAppFloatingButton from '@/features/layout/components/WhatsAppFloatingButton';

export default function StoreLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <div className="sticky top-0 z-40">
        <AnnouncementBar />
        <Navbar />
      </div>
      {children}
      <Footer />
      <CartDrawer />
      <WhatsAppFloatingButton
        intent="GENERAL_SUPPORT"
        data={{ subject: 'atención general y stock' }}
      />
    </>
  );
}
