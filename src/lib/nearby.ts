import nearby from './nearby-data.json';

export const places = nearby;
export const nearbyGroups = [
  { id: 'coast', en: 'Gulf Coast', zh: '海湾海滩' },
  { id: 'parks', en: 'Parks and trails', zh: '公园与步道' },
  { id: 'culture', en: 'Gardens and culture', zh: '花园与文化' },
];

export type NearbyPlace = (typeof places)[number];
export type NearbyLocale = 'en' | 'zh';

export function nearbyLocale(locale: string): NearbyLocale {
  return locale === 'zh' ? 'zh' : 'en';
}

export function nearbyMap(place: NearbyPlace) {
  const query = encodeURIComponent(place.en.name + ', ' + place.address);
  return 'https://www.google.com/maps/search/?api=1&query=' + query;
}

export const nearbyRatings: Record<string, { value: string; count: string }> = {
  'delnor-wiggins-pass-state-park': { value: '4.8', count: '5,172' },
  'clam-pass-park': { value: '4.7', count: '3,211' },
  'vanderbilt-beach-park': { value: '4.7', count: '1,138' },
  'naples-pier': { value: '4.7', count: '6,574' },
  'barefoot-beach-preserve': { value: '4.7', count: '3,027' },
};

export const nearbyRatingsSource = 'https://www.visitnaplesfl.com/beaches';
