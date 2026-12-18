export const GENRES = [
  'Action',
  'Adventure',
  'Comedy',
  'Drama',
  'Fantasy',
  'Historical',
  'Horror',
  'Isekai',
  'Josei',
  'Martial Arts',
  'Mecha',
  'Mystery',
  'Psychological',
  'Romance',
  'School Life',
  'Sci-Fi',
  'Seinen',
  'Shoujo',
  'Shounen',
  'Slice of Life',
  'Sports',
  'Supernatural',
  'Thriller',
];

export const MANGA_STATUSES = ['Ongoing', 'Completed', 'Hiatus'];

export const LIBRARY_SORTS = [
  { value: 'latest', label: 'Latest update' },
  { value: 'popular', label: 'Most popular' },
  { value: 'az', label: 'A to Z' },
  { value: 'za', label: 'Z to A' },
];

export const LIBRARY_PAGE_SIZE = 24;

export const ALLOWED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_ZIP_BYTES = 400 * 1024 * 1024;
export const MAX_PAGES_PER_CHAPTER = 500;

export const ASSET_ROOT = 'yoru';

export const DEFAULT_SETTINGS = {
  siteName: 'YORU 夜',
  heroTitle: 'Welcome to YORU',
  heroDescription:
    'Read manga on any screen. Fresh chapters, a library you can actually browse, and your place saved on this device. No account needed.',
  footerText: 'Only content the site owner has permission to distribute is published here.',
};
