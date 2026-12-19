import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/AuthContext';
import { SiteConfigProvider } from '@/components/SiteConfigContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import OtpModal from '@/components/OtpModal';
import WhatsAppWidget from '@/components/WhatsAppWidget';

export const metadata: Metadata = {
  title: 'RK Marriage Bureau — Find Your Perfect Life Partner',
  description:
    'RK Marriage Bureau: India’s premier matrimonial bureau. Phone and password member authentication, permanent unique Matrimony IDs, advanced match search, and strict member contact privacy.',
  keywords: 'RK Marriage Bureau, Marriage Bureau, Matrimony, Indian Wedding, Matrimony ID Search, Matrimonial Profiles',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;0,900;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col font-sans bg-[#FDF7FA] text-[#1F122B] antialiased selection:bg-[#EC4899] selection:text-white">
        <AuthProvider>
          <SiteConfigProvider>
            <Header />
            <OtpModal />
            <main className="flex-1">{children}</main>
            <Footer />
            <WhatsAppWidget />
          </SiteConfigProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
