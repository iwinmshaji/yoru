import { z } from 'zod';
import {
  GENRES,
  LIBRARY_PAGE_SIZE,
  LIBRARY_SORTS,
  MANGA_STATUSES,
  MAX_PAGES_PER_CHAPTER,
} from './constants.js';
import { isOwnedAsset } from './storage/assets.js';

const imageRef = z
  .object({ url: z.string().url(), publicId: z.string().min(1) })
  .refine(isOwnedAsset, 'Image was not uploaded through this site');

const pageRef = z
  .object({
    url: z.string().url(),
    publicId: z.string().min(1),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  })
  .refine(isOwnedAsset, 'Image was not uploaded through this site');

export const mangaInput = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  alternativeTitles: z.array(z.string().trim().min(1).max(200)).max(20).default([]),
  description: z.string().trim().max(5000).default(''),
  author: z.string().trim().min(1, 'Author is required').max(120),
  artist: z.string().trim().max(120).default(''),
  coverImage: imageRef,
  bannerImage: imageRef.nullable().default(null),
  genres: z.array(z.enum(GENRES)).max(12).default([]),
  status: z.enum(MANGA_STATUSES),
});

export const chapterInput = z.object({
  chapterNumber: z.coerce.number().min(0, 'Chapter number must be 0 or higher').max(99999),
  chapterTitle: z.string().trim().max(200).default(''),
  pages: z.array(pageRef).min(1, 'Add at least one page').max(MAX_PAGES_PER_CHAPTER),
  published: z.boolean().default(false),
});

export const loginInput = z.object({
  username: z.string().trim().min(1).max(60),
  password: z.string().min(1).max(200),
});

export const passwordInput = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(4, 'Use at least 4 characters').max(200),
});

export const settingsInput = z.object({
  siteName: z.string().trim().min(1).max(60),
  heroTitle: z.string().trim().min(1).max(120),
  heroDescription: z.string().trim().min(1).max(400),
  footerText: z.string().trim().max(300),
});

export const signInput = z.object({
  scope: z.enum(['cover', 'banner', 'pages']),
  mangaId: z.string().regex(/^[a-f0-9]{24}$/).optional(),
});

export const libraryQuery = z.object({
  page: z.coerce.number().int().min(1).max(10000).catch(1),
  q: z.string().trim().max(100).catch(''),
  genre: z.enum(GENRES).optional().catch(undefined),
  letter: z.string().regex(/^[A-Za-z#]$/).optional().catch(undefined),
  sort: z.enum(LIBRARY_SORTS.map((sort) => sort.value)).catch('latest'),
  limit: z.coerce.number().int().min(1).max(60).catch(LIBRARY_PAGE_SIZE),
});
