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

export const mapEmbedUrl = (() => {
  const { lat, lon } = site.geo;
  const d = 0.02;
  const bbox = [lon - d, lat - d / 1.6, lon + d, lat + d / 1.6].map((v) => v.toFixed(5)).join(',');
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`;
})();

export const mapLink = `https://yandex.ru/maps/?pt=${site.geo.lon},${site.geo.lat}&z=16&l=map`;
