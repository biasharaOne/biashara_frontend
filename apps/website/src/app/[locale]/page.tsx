import { Navbar } from "@/components/navbar/navbar";
import { Footer } from "@/components/footer";

import { Hero } from "@/components/home/hero";
import { Features } from "@/components/home/features";
import { Benefits } from "@/components/home/benefits";
import { WhyItWorks } from "@/components/home/why-it-works";
import { PlatformPresentation } from "@/components/home/platform-presentation";
import { WhyBiasharaOne } from "@/components/home/why-biashara-one";
import { Testimonies } from "@/components/home/testimonies";
import { WhereToStart } from "@/components/home/where-to-start";
import { Proven } from "@/components/home/proven";
import { Faq } from "@/components/home/faq";
import { GetStarted } from "@/components/home/get-started";
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Metadata } from 'next';

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> }
): Promise<Metadata> {
  const resolvedParams = await params;
  const locale = resolvedParams.locale;
  const t = await getTranslations({ locale, namespace: 'metadata.home' });

  return {
    title: t('title'),
    description: t('description'),
  };
}
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <Navbar />

      <main className="flex-1 w-full flex flex-col items-center">
        <Hero />
        <Features />
        <Benefits />
        <WhyItWorks />
        <PlatformPresentation />
        <WhyBiasharaOne />
        <Testimonies />
        <WhereToStart />
        <Proven />
        <GetStarted />
        <Faq />
      </main>

      <Footer />
    </div>
  );
}
