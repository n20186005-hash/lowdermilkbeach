import { setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';
import { places } from '@/lib/nearby';
import GuideSubpage from '@/components/GuideSubpage';
import {
  buildBreadcrumbLd,
  buildFaqPageLd,
  buildSubpageMetadata,
  buildWebPageLd,
} from '@/lib/subpage-meta';
import {
  TOPICS,
  NAMESPACE_BY_SLUG,
  getTopic,
  relatedTopics,
} from '@/lib/topics';

export function generateStaticParams() {
  return TOPICS.flatMap((t) => [
    { locale: 'en', topic: t.slug },
    { locale: 'zh', topic: t.slug },
  ]);
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; topic: string }>;
}): Promise<Metadata> {
  const { locale, topic } = await params;
  const ns = NAMESPACE_BY_SLUG[topic];
  const messages = (await import(`@/messages/${locale}.json`)).default;
  const page = messages[ns];

  return buildSubpageMetadata({
    locale,
    path: `/${topic}`,
    title: page.metaTitle,
    description: page.metaDescription,
  });
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ locale: string; topic: string }>;
}) {
  const { locale, topic } = await params;
  setRequestLocale(locale);
  const ns = NAMESPACE_BY_SLUG[topic];
  const messages = (await import(`@/messages/${locale}.json`)).default;
  const page = messages[ns];
  const def = getTopic(topic)!;

  const partner = def.partner
    ? {
        path: `/${def.partner}`,
        label:
          messages[NAMESPACE_BY_SLUG[def.partner]]?.ctaLabel ||
          messages[NAMESPACE_BY_SLUG[def.partner]]?.title ||
          '',
      }
    : undefined;

  const related = relatedTopics(topic).map((t) => ({
    path: `/${t.slug}`,
    label: messages[t.namespace]?.title || t.slug,
  }));

  const comparisonPlaces: Record<string, string> = {
    'lowdermilk-vs-clam-pass': 'clam-pass-park',
    'lowdermilk-vs-vanderbilt': 'vanderbilt-beach-park',
    'lowdermilk-vs-delnor-wiggins': 'delnor-wiggins-pass-state-park',
    'lowdermilk-vs-naples-pier': 'naples-pier',
  };
  const nearbyPlace = places.find(place => place.slug === comparisonPlaces[topic]);
  const nearbyLink = nearbyPlace ? {
    path: `/nearby/${nearbyPlace.slug}`,
    label: nearbyPlace[locale === 'zh' ? 'zh' : 'en'].name,
  } : topic === 'nearby-attractions' ? {
    path: '/nearby',
    label: locale === 'zh' ? '周边景点详情与地图' : 'Nearby place guides and maps',
  } : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildBreadcrumbLd(locale, `/${topic}`, page.title)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildFaqPageLd(page.faq || [])),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildWebPageLd(locale, `/${topic}`, page.title, page.metaDescription)
          ),
        }}
      />
      <GuideSubpage
        namespace={ns}
        partner={partner}
        related={nearbyLink ? [nearbyLink, ...related] : related}
      />
    </>
  );
}
