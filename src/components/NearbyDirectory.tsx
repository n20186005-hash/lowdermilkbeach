import { nearbyGroups, nearbyLocale, places } from '@/lib/nearby';

export default function NearbyDirectory({ locale }: { locale: string }) {
  const lang = nearbyLocale(locale);

  return (
    <div className="space-y-8">
      {nearbyGroups.map(group => (
        <section key={group.id}>
          <h2 className="font-display text-xl font-semibold mb-4">{group[lang]}</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {places.filter(place => place.group === group.id).map(place => (
              <a
                key={place.slug}
                href={`/${lang}/nearby/${place.slug}`}
                className="rounded-xl border p-4 transition-transform hover:-translate-y-0.5"
                style={{ borderColor: 'var(--border-color)', background: 'var(--bg-tertiary)' }}
              >
                <span className="font-semibold">{place[lang].name}</span>
                <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {place[lang].intro}
                </p>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
