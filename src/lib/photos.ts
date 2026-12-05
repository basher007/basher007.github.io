import categoriesRaw from '../data/categories.json';
import curationRaw from '../data/photos.json';
import siteData from '../data/site.json';

export type Category = {
  id: string;
  slug: string;
  title: string;
  short: string;
  cta: string;
  cover?: string;
  description: string;
};

export type Photo = {
  category: string;
  file: string;
  width: number;
  height: number;
  date: string;
  featured: boolean;
  score: number;
  n: number;
  alt: string;
  caption: string;
  img: any;
};

export const categories = categoriesRaw as Category[];
export const categoryById = new Map(categories.map((c) => [c.id, c]));

/**
 * Источник правды — папки: src/assets/photos/<категория>/*.jpg
 * Файл photos.json — только кураторские данные (что показать в витрине).
 * Фото, которого нет в photos.json (например, только что загруженное),
 * считается избранным и сразу появляется в разделе.
 */
const modules = import.meta.glob('../assets/photos/*/*.jpg', {
  eager: true,
  import: 'default',
}) as Record<string, any>;

type Curation = { file: string; featured?: boolean; score?: number; date?: string; caption?: string };

const curation = new Map<string, Curation>(
  (curationRaw as Curation[]).map((item) => [item.file, item]),
);

const counters = new Map<string, number>();

export const photos: Photo[] = Object.entries(modules)
  .map(([key, img]) => {
    const file = key.replace('../assets/photos/', '');
    const [category, name] = file.split('/');
    const known = curation.get(file);
    const dateFromName = /^(\d{4})-(\d{2})-(\d{2})/.exec(name);
    const date = known?.date || (dateFromName ? dateFromName[0] : '');
    const title = categoryById.get(category)?.title ?? 'Мебель';

    const n = (counters.get(category) ?? 0) + 1;
    counters.set(category, n);

    const caption = known?.caption?.trim() ?? '';
    const year = date ? date.slice(0, 4) : '';
    const fallbackAlt = `${title} на заказ${year ? `, ${year} год` : ''} — фото ${n}`;

    return {
      category,
      file,
      width: img.width,
      height: img.height,
      date,
      featured: known ? Boolean(known.featured) : true,
      score: known?.score ?? 0.5,
      n,
      caption,
      alt: caption || fallbackAlt,
      img,
    } satisfies Photo;
  })
  .filter((p) => categoryById.has(p.category))
  .sort((a, b) => a.file.localeCompare(b.file));

const byCat = new Map<string, Photo[]>();
for (const p of photos) {
  if (!byCat.has(p.category)) byCat.set(p.category, []);
  byCat.get(p.category)!.push(p);
}

/** Избранные сначала (по оценке), затем остальные — от новых к старым. */
export function photosOf(categoryId: string): Photo[] {
  const list = [...(byCat.get(categoryId) ?? [])];
  const featured = list.filter((p) => p.featured).sort((a, b) => b.score - a.score || a.file.localeCompare(b.file));
  const rest = list
    .filter((p) => !p.featured)
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.file.localeCompare(a.file));
  return [...featured, ...rest];
}

export function featuredOf(categoryId: string): Photo[] {
  return photosOf(categoryId).filter((p) => p.featured);
}

export function coverOf(categoryId: string, exclude?: Photo): Photo | undefined {
  const explicit = (categories.find((c) => c.id === categoryId) as { cover?: string } | undefined)?.cover;
  if (explicit) {
    const picked = photos.find((p) => p.file === explicit);
    if (picked) return picked;
  }
  const list = photosOf(categoryId).filter((p) => p !== exclude);
  const landscape = list.find(
    (p) => p.featured && p.width / p.height >= 1.2 && p.width >= 1000,
  );
  return landscape ?? list.find((p) => p.featured) ?? list[0];
}

export function countOf(categoryId: string): number {
  return byCat.get(categoryId)?.length ?? 0;
}

const heroFile = (siteData as { hero?: string }).hero;

const assetImages = import.meta.glob('../assets/*.jpg', {
  eager: true,
  import: 'default',
}) as Record<string, any>;

/** Главное фото: кадр из витрины ("kitchens/файл.jpg") или файл из src/assets. */
export const heroPhoto: Photo | undefined =
  heroFile && heroFile.includes('/') ? photos.find((p) => p.file === heroFile) : undefined;

export const heroImage: any =
  heroPhoto?.img ||
  (heroFile ? assetImages[`../assets/${heroFile}`] : undefined) ||
  photosOf('kitchens').find((p) => p.featured && p.width / p.height >= 1.35 && p.width >= 1200)?.img ||
  photosOf('kitchens')[0].img;

export const heroAlt = 'Кухни и корпусная мебель на КМВ — мастерская «МВ Мебель»';

export const featuredPhotos: Photo[] = photos.filter((p) => p.featured);

export const totalPhotos = photos.length;
