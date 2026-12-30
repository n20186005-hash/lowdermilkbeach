import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { nearbyEditorial, nearbyGroups, nearbyLocale, nearbyMap, nearbyOperator, nearbyRatings, nearbyRatingsSource, places } from '@/lib/nearby';
import visitNotes from '@/lib/nearby-visit.json';
import { BASE_URL, buildSubpageMetadata } from '@/lib/subpage-meta';

type Props = { params: Promise<{ locale: string; place: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return places.flatMap(place => ['en', 'zh'].map(locale => ({ locale, place: place.slug })));
}

const notes: Record<string, (typeof visitNotes)[keyof typeof visitNotes]> = visitNotes;

const tinCityCruise = {
  url: 'https://us.trip.com/things-to-do/detail/106930248/?Allianceid=7974128&SID=339448523&trip_sub1=tin-city-naples-sightseeing&trip_sub3=D22923049',
  en: {
    title: 'Naples sightseeing cruise from Tin City',
    description: 'Pure Florida’s 90-minute sightseeing cruise leaves from Tin City aboard the Double Sunshine. Check departure times and cancellation terms on Trip.com before booking. Wildlife sightings vary.',
    disclosure: 'We may earn a commission if you book through this Trip.com link.',
    button: 'Check cruise times on Trip.com',
    freeOption: 'Free self-guided option: Browse Tin City’s waterfront shops and watch boats from public walkways. No cruise ticket is needed.',
  },
  zh: {
    title: '从 Tin City 出发的那不勒斯观光船',
    description: 'Pure Florida 的 Double Sunshine 观光船从 Tin City 出发，航程约 90 分钟。预订前请在 Trip.com 核对出发时间和取消条款。能否看到野生动物视当天情况而定。',
    disclosure: '如果你通过此 Trip.com 链接预订，我们可能会获得佣金。',
    button: '在 Trip.com 查看船班',
    freeOption: '免费自助选项：逛逛 Tin City 的滨水商店，在公共步道上看船，无需购买船票。',
  },
};

function GuideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-2xl font-semibold mb-3">{title}</h2>
      {children}
    </section>
  );
}

const stayAdvice = {
  downtown: {
    en: 'Base yourself in Old Naples if your plans include downtown dining, Cambier Park and the historic streets. Group the downtown stops on foot and use a separate ride for Lowdermilk Park or North Naples.',
    zh: '若行程包括市中心用餐、坎比尔公园和老城街道，可住老那不勒斯。把市区景点集中步行，去劳德米尔克公园或北那不勒斯时再安排交通。',
  },
  north: {
    en: 'Stay in North Naples if this visit is part of a day around Vanderbilt Beach or Pelican Bay. For an evening downtown, plan the trip back to your hotel separately.',
    zh: '若想把这里和范德比尔特海滩或鹈鹕湾一带排在同一天，可住北那不勒斯。晚上到市中心用餐的话，单独安排回住宿的交通。',
  },
  east: {
    en: 'For a driving itinerary, compare lodging in East Naples near the US-41 corridor. Old Naples works well if you also want a downtown evening. Keep this stop as a separate drive.',
    zh: '自驾可比较东那不勒斯 US-41 沿线住宿。若也想在市区逛夜景，住老那不勒斯也方便，前往这里单独安排一段车程。',
  },
  inland: {
    en: 'For an early boardwalk entry, choose lodging around North Naples and leave time for the drive inland. Pack water before leaving your accommodation.',
    zh: '预约了较早的栈道入场时段，可考虑住北那不勒斯，给往内陆开的车程留出时间，出门前备好饮水。',
  },
  bonita: {
    en: 'Use Bonita Springs as a base if your plans also cover Old 41 and the Bonita Beach area. Make Naples a separate excursion to keep the day manageable.',
    zh: '如果还要逛 Old 41 和博尼塔海滩一带，可住博尼塔斯普林斯。去那不勒斯的景点另排一趟，行程更从容。',
  },
  marco: {
    en: 'Stay on Marco Island if you plan to linger at the lagoon or beach. If staying in Naples, leave time for the drive back after your shoreline walk.',
    zh: '想在潟湖或沙滩多停留一会儿，可住马可岛。若住在那不勒斯，沿岸走完后记得给开车回去留出时间。',
  },
};

function lodgingArea(address: string) {
  if (address.includes('Marco Island')) return stayAdvice.marco;
  if (/34134|34135/.test(address)) return stayAdvice.bonita;
  if (address.endsWith('34120')) return stayAdvice.inland;
  if (/34103|34108|34109|34110/.test(address)) return stayAdvice.north;
  if (/34104|34112|34113/.test(address)) return stayAdvice.east;
  return stayAdvice.downtown;
}

const labels = {
  en: {
    nearby: 'Nearby places', manager: 'Managed by', facts: 'Visitor information', address: 'Address',
    hours: 'Opening hours', fee: 'Admission and parking',
    operator: 'Visitor information and tickets', route: 'Getting there', walk: 'Suggested walking route',
    explore: 'Explore the area', tips: 'Plan your visit', feature: 'Highlights', discover: 'History, design and what to look for',
    notice: 'Before you go', lodging: 'Where to stay', directions: 'Address and map', type: 'Category',
    planQuestion: 'How should I plan a short visit?', stayQuestion: 'Where should I base myself for this visit?',
    photos: 'Photo spot', reviews: 'Visitor reviews', reviewLink: 'Read recent visitor reviews on Google Maps',
    faq: 'Frequently asked questions', related: 'Other places nearby',
    questions: ['Which address should I use for navigation?', 'When can I go?', 'How much should I budget for entry or parking?', 'Where do I start my visit?', 'Where can I take a photo?'],
  },
  zh: {
    nearby: '周边游览', manager: '管理主体', facts: '基础信息', address: '地址',
    hours: '开放时间', fee: '门票与停车费',
    operator: '查看游览公告与票务', route: '交通方式', walk: '步行游览路线',
    explore: '走进景点', tips: '游览建议', feature: '景点特色', discover: '历史、设计与现场看点',
    notice: '游览须知', lodging: '住宿建议', directions: '交通指南与地图', type: '景点类型',
    planQuestion: '时间不多，怎么安排这一站？', stayQuestion: '以哪里为住宿落脚点方便？',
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
  const cruise = place.slug === 'tin-city' ? tinCityCruise[lang] : null;
  const manager = nearbyOperator(place, lang);
  const directory = `/${lang}/nearby`;
  const url = `${BASE_URL}${directory}/${place.slug}`;
  const map = nearbyMap(place);
  const rating = nearbyRatings[place.slug];
  const { feature, tip, highlight } = notes[place.slug][lang];
  const stay = lodgingArea(place.address)[lang];
  const mapLabel = lang === 'zh' ? `在 Google 地图打开${page.name}` : `Find ${page.name} on Google Maps`;
  const category = nearbyGroups.find(group => group.id === place.group)?.[lang];
  const facts = [[t.address, place.address], [t.manager, manager], [t.type, category], [t.hours, page.hours], [t.fee, page.fee]];
  const visitNotice = place.group === 'coast'
    ? lang === 'zh' ? '走标示的公共入口，回程认准下沙滩的通道。遇到封闭区，按现场标牌绕行。' : 'Use the signed public access and note the crossover you used to reach the beach. Follow site signage around closed areas.'
    : place.group === 'parks'
      ? lang === 'zh' ? '把补水和返程算进行程。在窄栈道或步道上停留取景时，给其他使用者留出通道。' : 'Plan for water and the walk back. Keep narrow sections of trail and boardwalk clear when you stop.'
      : lang === 'zh' ? '有指定场次的活动按票面或订单时间抵达。拍摄前留意展厅、演出场地或参观区域的现场标示。' : 'For a timed activity, arrive according to your booking. Look for posted photography and access rules at venues.';
  const answers = [place.address, page.hours, page.fee, page.route, page.photo];
  const faq = [
    editorial.faq,
    { question: t.planQuestion, answer: tip },
    { question: t.stayQuestion, answer: stay },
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
            <p className="mt-4 text-lg" style={{ color: 'var(--text-secondary)' }}>{feature}</p>
            <p className="mt-4 text-sm">
              {rating && <span className="mr-3">{rating.value} ★ ({rating.count})</span>}
              {page.hours}
            </p>
            <a href={map} className="inline-block mt-2 underline underline-offset-4" style={{ color: 'var(--accent)' }}>{mapLabel}</a>
          </div>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={place.image.path} alt={page.name} className="w-full max-h-[25rem] object-cover rounded-2xl" width={place.image.width} height={place.image.height} loading="lazy" />
            {place.slug === 'naples-pier' && (
              <figcaption className="text-sm mt-2">{lang === 'zh' ? '码头重建前的实景' : 'Naples Pier before reconstruction'}</figcaption>
            )}
          </figure>
          <GuideSection title={t.explore}>
            <p className="leading-relaxed">{page.intro}</p>
          </GuideSection>
          <GuideSection title={t.tips}>
            <p className="leading-relaxed">{tip}</p>
          </GuideSection>
          {cruise && (
            <section aria-labelledby="tin-city-cruise" className="space-y-4 rounded-xl border p-5 sm:p-6" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-tertiary)' }}>
              <h2 id="tin-city-cruise" className="font-display text-2xl font-semibold">{cruise.title}</h2>
              <p className="leading-relaxed">{cruise.description}</p>
              <p id="tin-city-cruise-disclosure" className="text-sm leading-relaxed">{cruise.disclosure}</p>
              <a
                href={tinCityCruise.url}
                rel="sponsored"
                aria-describedby="tin-city-cruise-disclosure"
                className="inline-flex min-h-16 w-full items-center justify-center rounded-lg bg-water-800 px-5 py-3 text-center font-semibold text-white hover:bg-water-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current sm:w-auto"
              >
                {cruise.button}
              </a>
              <p className="leading-relaxed">{cruise.freeOption}</p>
            </section>
          )}
          <GuideSection title={t.feature}>
            <p className="leading-relaxed">{highlight}</p>
          </GuideSection>
          <section className="rounded-xl border p-5 sm:p-6" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-tertiary)' }}>
            <h2 className="font-display text-2xl font-semibold mb-3">{lang === 'zh' ? `关于${page.name}` : `About ${page.name}`}</h2>
            <p className="font-medium mb-2">{t.manager} · {manager}</p>
            <a href={place.website} className="underline underline-offset-4">{t.operator}</a>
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
          <GuideSection title={t.hours}>
            <p className="leading-relaxed">{page.hours}</p>
          </GuideSection>
          <GuideSection title={t.fee}>
            <p className="leading-relaxed">{page.fee}</p>
          </GuideSection>
          <GuideSection title={t.route}>
            <p className="leading-relaxed">{page.route}</p>
          </GuideSection>
          <GuideSection title={t.discover}>
            <p className="leading-relaxed">{editorial.background}</p>
          </GuideSection>
          <GuideSection title={t.walk}>
            <ol className="list-decimal pl-6 space-y-2">
              {editorial.steps.map(step => <li key={step}>{step}</li>)}
            </ol>
          </GuideSection>
          <GuideSection title={t.notice}>
            <p className="leading-relaxed">{visitNotice}</p>
          </GuideSection>
          <section>
            <h2 className="font-display text-2xl font-semibold mb-3">{t.photos}</h2>
            <p className="leading-relaxed">{page.photo}</p>
          </section>
          <GuideSection title={t.lodging}>
            <p className="leading-relaxed">{stay}</p>
          </GuideSection>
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
          <GuideSection title={t.directions}>
            <address className="not-italic mb-2">{place.address}</address>
            <a href={map} className="underline underline-offset-4" style={{ color: 'var(--accent)' }}>{mapLabel}</a>
          </GuideSection>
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
