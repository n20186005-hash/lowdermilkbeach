import nearby from './nearby-data.json';
import editorial from './nearby-editorial.json';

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
  const params = new URLSearchParams({ api: '1', query: `${place.en.name}, ${place.address}` });
  return `https://www.google.com/maps/search/?${params.toString()}`;
}

export const nearbyEditorial: Record<string, (typeof editorial)[keyof typeof editorial]> = editorial;

const operatorNamesZh: Record<string, string> = {
  'City of Naples': '那不勒斯市政府',
  'City of Naples (public street)': '那不勒斯市政府（公共街道）',
  'Collier County Parks & Recreation': '科利尔县公园与娱乐部门',
  'Florida State Parks': '佛罗里达州立公园系统',
  'Naples Botanical Garden': '那不勒斯植物园',
  'Naples Historical Society': '那不勒斯历史协会',
  'National Audubon Society': '美国国家奥杜邦协会',
  'Holocaust Museum & Cohen Education Center': '大屠杀博物馆与科恩教育中心',
  'Collier County Museums': '科利尔县博物馆体系',
  'Revs Institute': '雷夫斯汽车博物馆',
  'The Naples Players': '那不勒斯剧团',
  'Tin City Waterfront Shops': '锡城水岸街区运营方',
  'Wonder Gardens': '奇趣花园',
  'Naples Zoo at Caribbean Gardens': '加勒比花园那不勒斯动物园',
  'Rookery Bay National Estuarine Research Reserve': '鲁克里湾国家河口研究保护区',
  'Golisano Children’s Museum of Naples': '戈利萨诺那不勒斯儿童博物馆',
};

export function nearbyOperator(place: NearbyPlace, locale: NearbyLocale) {
  return locale === 'zh' ? operatorNamesZh[place.operator] ?? place.operator : place.operator;
}

export const nearbyRatings: Record<string, { value: string; count: string }> = {
  'delnor-wiggins-pass-state-park': { value: '4.8', count: '5,172' },
  'clam-pass-park': { value: '4.7', count: '3,211' },
  'vanderbilt-beach-park': { value: '4.7', count: '1,138' },
  'naples-pier': { value: '4.7', count: '6,574' },
  'barefoot-beach-preserve': { value: '4.7', count: '3,027' },
};

export const nearbyRatingsSource = 'https://www.visitnaplesfl.com/beaches';
