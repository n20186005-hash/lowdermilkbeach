import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { nearbyEditorial, nearbyLocale, nearbyMap, nearbyOperator, nearbyRatings, nearbyRatingsSource, places } from '@/lib/nearby';
import { BASE_URL, buildSubpageMetadata } from '@/lib/subpage-meta';

type Props = { params: Promise<{ locale: string; place: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return places.flatMap(place => ['en', 'zh'].map(locale => ({ locale, place: place.slug })));
}

const labels = {
  en: {
    nearby: 'Nearby places', manager: 'Managed by', facts: 'Visitor information', address: 'Address',
    hours: 'Opening hours', fee: 'Admission and parking',
    operator: 'Visit information from the operator', route: 'Getting there and visit tips', walk: 'Suggested walking route',
    photos: 'Photo spot', reviews: 'Visitor reviews', reviewLink: 'Read recent visitor reviews on Google Maps',
    faq: 'Frequently asked questions', related: 'Other places nearby',
    questions: ['Which address should I use for navigation?', 'When can I go?', 'How much should I budget for entry or parking?', 'Where do I start my visit?', 'Where can I take a photo?'],
  },
  zh: {
    nearby: '周边游览', manager: '管理主体', facts: '基础信息', address: '地址',
    hours: '开放时间', fee: '门票与停车费',
    operator: '查看管理方游览公告', route: '交通与游览建议', walk: '步行游览路线',
    photos: '拍照机位', reviews: '游客评价', reviewLink: '在 Google 地图查看近期游客评价',
    faq: '常见问题', related: '同类周边景点',
    questions: ['导航到哪个地址？', '什么时间可以去？', '入场或停车需准备多少费用？', '从哪里开始游览？', '在哪里拍照？'],
  },
};

async function getPlace(params: Props['params']) {
  const { locale, place: slug } = await params;
  const place = places.find(place => place.slug === slug);
  if (!place) notFound();
  return { lang: nearbyLocale(locale), place };
}

export async function generateMetadata({ params }: Props) {
  const { lang, place } = await getPlace(params);
  const page = place[lang];
  const result = buildSubpageMetadata({
    locale: lang, path: '/nearby/' + place.slug,
    title: lang === 'zh' ? page.name + '游览指南｜佛罗里达州那不勒斯' : page.name + ' Visitor Guide | Naples, Florida',
    description: page.intro,
  });
  return { ...result, openGraph: { ...result.openGraph, images: [{ url: BASE_URL + place.image.path, alt: page.name, width: place.image.width, height: place.image.height }] } };
}

export default async function NearbyPlacePage({ params }: Props) {
  const { lang, place } = await getPlace(params);
  setRequestLocale(lang);
  const page = place[lang];
  const t = labels[lang];
  const editorial = nearbyEditorial[place.slug][lang];
  const manager = nearbyOperator(place, lang);
  const directory = `/${lang}/nearby`;
  const url = `${BASE_URL}${directory}/${place.slug}`;
  const map = nearbyMap(place);
  const rating = nearbyRatings[place.slug];
  const facts = [[t.address, place.address], [t.hours, page.hours], [t.fee, page.fee]];
  const answers = [place.address, page.hours, page.fee, page.route, page.photo];
  const faq = [
    editorial.faq,
    ...t.questions.map((question, index) => ({ question, answer: answers[index] })),
  ];
  const related = places.filter(other => other.group === place.group && other.slug !== place.slug).slice(0, 3);
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TouristAttraction', '@id': url + '#place', name: page.name,
        description: page.intro, address: place.address, hasMap: map, image: BASE_URL + place.image.path,
        sameAs: place.website,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Lowdermilk Park', item: BASE_URL + '/' + lang },
          { '@type': 'ListItem', position: 2, name: t.nearby, item: BASE_URL + directory },
          { '@type': 'ListItem', position: 3, name: page.name, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <Header />
      <main className="section-padding">
        <article className="max-w-4xl mx-auto space-y-10">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
          <div>
            <a href={directory} className="underline underline-offset-4" style={{ color: 'var(--accent)' }}>{t.nearby}</a>
            <h1 className="font-display text-3xl sm:text-5xl font-bold mt-5">{page.name}</h1>
            <p className="mt-4 text-lg" style={{ color: 'var(--text-secondary)' }}>{page.intro}</p>
            <p className="mt-4 text-sm">
              {rating && <span className="mr-3">{rating.value} ★ ({rating.count})</span>}
              {page.hours}
            </p>
            <a href={map} className="inline-block mt-2 underline underline-offset-4" style={{ color: 'var(--accent)' }}>{lang === 'zh' ? `在 Google 地图打开${page.name}` : `Find ${page.name} on Google Maps`}</a>
          </div>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={place.image.path} alt={page.name} className="w-full max-h-[34rem] object-cover rounded-2xl" width={place.image.width} height={place.image.height} loading="lazy" />
            {place.slug === 'naples-pier' && (
              <figcaption className="text-sm mt-2">{lang === 'zh' ? '码头重建前的实景' : 'Naples Pier before reconstruction'}</figcaption>
            )}
          </figure>
          <section className="rounded-xl border p-5 sm:p-6" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-tertiary)' }}>
            <h2 className="font-display text-2xl font-semibold mb-3">{lang === 'zh' ? `关于${page.name}` : `About ${page.name}`}</h2>
            <p className="font-medium mb-2">{t.manager} · {manager}</p>
            <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{editorial.background}</p>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold mb-4">{t.facts}</h2>
            <dl className="rounded-xl border divide-y" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-tertiary)' }}>
              {facts.map(([label, value]) => (
                <div key={label} className="grid gap-2 p-4 sm:grid-cols-[10rem_1fr]">
                  <dt className="font-semibold">{label}</dt><dd>{value}</dd>
                </div>
              ))}
            </dl>
            <a href={place.website} className="inline-block mt-4 underline underline-offset-4">{t.operator}</a>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold mb-3">{t.route}</h2>
            <p className="leading-relaxed">{page.route}</p>
            <h3 className="font-display text-xl font-semibold mt-6 mb-3">{t.walk}</h3>
            <ol className="list-decimal pl-6 space-y-2">
              {editorial.steps.map(step => <li key={step}>{step}</li>)}
            </ol>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold mb-3">{t.photos}</h2>
            <p className="leading-relaxed">{page.photo}</p>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold mb-3">{t.reviews}</h2>
            {rating && (
              <p className="mb-2">
                {rating.value} / 5 ({rating.count}) · Google Maps ·{' '}
                <a href={nearbyRatingsSource} className="underline underline-offset-4">Visit Naples</a>
                {' · '}{lang === 'zh' ? '2026 年 12 月 3 日' : 'December 3, 2026'}
              </p>
            )}
            <a href={map} className="underline underline-offset-4">{t.reviewLink}</a>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold mb-4">{t.faq}</h2>
            <div className="space-y-3">
              {faq.map(({ question, answer }) => (
                <details key={question} className="rounded-xl border p-4" style={{ borderColor: 'var(--border-color)' }}>
                  <summary className="cursor-pointer font-semibold">{question}</summary>
                  <p className="mt-3 leading-relaxed">{answer}</p>
                </details>
              ))}
            </div>
          </section>
          <section>
            <h2 className="font-display text-2xl font-semibold mb-3">{t.related}</h2>
            <ul className="space-y-2">
              {related.map(other => <li key={other.slug}><a href={directory + '/' + other.slug} className="underline underline-offset-4">{other[lang].name}</a></li>)}
            </ul>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
