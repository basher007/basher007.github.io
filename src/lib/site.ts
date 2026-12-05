import siteRaw from '../data/site.json';

export type Phone = { display: string; href: string };

export type Site = {
  name: string;
  tagline: string;
  region: string;
  phones: Phone[];
  email: string;
  address: string;
  addressShort: string;
  city: string;
  cityIn: string;
  hours: string;
  geo: { lat: number; lon: number };
  hero?: string;
  founded: number;
  about: string[];
  advantages: { intro: string; items: { title: string; text: string }[] };
};

export const site = siteRaw as Site;

export const primaryPhone = site.phones[0];

/**
 * Официальный виджет Яндекс.Карт (iframe). Ключ API не нужен — в отличие от
 * JS API 2.1, который с 2019 года без ключа не обслуживается.
 */
export const mapEmbedUrl = (() => {
  const { lat, lon } = site.geo;
  const ll = `${lon}%2C${lat}`;
  return `https://yandex.ru/map-widget/v1/?ll=${ll}&z=16&pt=${lon}%2C${lat}%2Cpm2rdm&l=map`;
})();

export const mapLink = `https://yandex.ru/maps/?pt=${site.geo.lon},${site.geo.lat}&z=16&l=map`;
