'use client';

import { Footer } from '@/components/shared/footer';
import { Navbar } from '@/components/shared/navbar/navbar';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen flex flex-col bg-background font-sans antialiased text-foreground overflow-x-hidden">
      <Navbar />

      {/* flex-1 ensures it takes up all available space between Navbar and Footer */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-12 sm:py-24">
        <div className="w-full max-w-[500px] space-y-10">
          {children}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
