import { setRequestLocale } from 'next-intl/server';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import NearbyDirectory from '@/components/NearbyDirectory';
import { nearbyLocale } from '@/lib/nearby';
import { buildSubpageMetadata } from '@/lib/subpage-meta';

const copy = {
  en: { title: 'Places to visit near Lowdermilk Park', description: 'Explore Naples, Florida, from Gulf beaches and mangrove boardwalks to botanical gardens and historic Old Naples.' },
  zh: { title: '劳德米尔克公园周边景点', description: '探索佛罗里达州那不勒斯的海湾沙滩、红树林栈道、植物园和老城历史建筑。' },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildSubpageMetadata({ locale, path: '/nearby', ...copy[nearbyLocale(locale)] });
}

export default async function NearbyPage({ params }: { params: Promise<{ locale: string }> }) {
  const lang = nearbyLocale((await params).locale);
  setRequestLocale(lang);

  return (
    <>
      <Header />
      <main className="section-padding">
        <div className="max-w-4xl mx-auto">
          <h1 className="font-display text-3xl sm:text-5xl font-bold mb-4">{copy[lang].title}</h1>
          <p className="mb-10" style={{ color: 'var(--text-secondary)' }}>{copy[lang].description}</p>
          <NearbyDirectory locale={lang} />
        </div>
      </main>
      <Footer />
    </>
  );
}
