import { getLocale } from 'next-intl/server';
import { officialForecastUrl } from '@/lib/open-meteo';

const forecastCopy = {
  "en": {
    "heading": "Beach weather and tides",
    "intro": "Check local weather, NOAA tide predictions and posted beach conditions before entering the water.",
    "link": "National Weather Service forecast for coastal Naples",
    "privacy": "This site does not automatically request weather or tide data. If you follow an external link, the destination’s privacy policy applies.",
    "tide": "NOAA tide predictions for Naples"
  },
  "zh": {
    "heading": "海滩天气与潮汐",
    "intro": "下水前请查看当地天气、NOAA 潮汐预报及现场海滩提示。",
    "link": "美国国家气象局：那不勒斯沿海预报",
    "privacy": "本站不会自动请求天气或潮汐数据。打开外部链接后，适用目标网站的隐私政策。",
    "tide": "NOAA 那不勒斯站潮汐预报"
  }
};

export default async function WeatherTideSection() {
  const locale = await getLocale();
  const copy = forecastCopy[locale as keyof typeof forecastCopy] ?? forecastCopy.en;
  return (
    <section id="beach-weather" className="section-padding" style={{ background: 'var(--bg-secondary)' }}>
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="font-display text-3xl sm:text-4xl font-semibold mb-2">{copy.heading}</h2>
        <p className="mb-4">{copy.intro}</p>
        <ul className="space-y-2">
          <li><a className="underline underline-offset-4" href={officialForecastUrl} rel="noreferrer">{copy.link}</a></li>
          <li><a className="underline underline-offset-4" href={"https://tidesandcurrents.noaa.gov/noaatidepredictions.html?id=8725110"} rel="noreferrer">{copy.tide}</a></li>
        </ul>
        <p className="mt-4 text-sm" style={{ color: 'var(--text-muted)' }}>{copy.privacy}</p>
      </div>
    </section>
  );
}
