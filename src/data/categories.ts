import { CategoryDefinition } from '../types/tools';

export const TOOL_CATEGORIES: CategoryDefinition[] = [
  {
    id: 'image-tools',
    name: 'Image Tools',
    slug: 'image-tools',
    description: 'Compress, resize, and optimize JPG, PNG, and WebP images right in your browser.',
    icon: 'ImageDown',
    accentClass: 'text-blue-600 dark:text-blue-400',
  },
  {
    id: 'pdf-tools',
    name: 'PDF Tools',
    slug: 'pdf-tools',
    description: 'Document utilities for compressing, merging, and exporting PDF files.',
    icon: 'FileText',
    accentClass: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'text-tools',
    name: 'Text Tools',
    slug: 'text-tools',
    description: 'Count words, analyze reading time, convert text casing, and clean formatting.',
    icon: 'AlignLeft',
    accentClass: 'text-sky-600 dark:text-sky-400',
  },
  {
    id: 'calculators',
    name: 'Calculators',
    slug: 'calculators',
    description: 'Accurate everyday calculators for age, percentages, and financial planning.',
    icon: 'Calculator',
    accentClass: 'text-violet-600 dark:text-violet-400',
  },
  {
    id: 'developer-tools',
    name: 'Developer Tools',
    slug: 'developer-tools',
    description: 'Format JSON, test patterns, decode tokens, and inspect structured data cleanly.',
    icon: 'Code2',
    accentClass: 'text-blue-600 dark:text-blue-400',
  },
  {
    id: 'seo-tools',
    name: 'SEO Tools',
    slug: 'seo-tools',
    description: 'Build search-ready meta tags, Open Graph cards, and crawler directives.',
    icon: 'SearchCheck',
    accentClass: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'converters',
    name: 'Converters',
    slug: 'converters',
    description: 'Convert US imperial, UK, and metric units for length, weight, temperature, and data.',
    icon: 'ArrowLeftRight',
    accentClass: 'text-sky-600 dark:text-sky-400',
  },
  {
    id: 'date-time-tools',
    name: 'Date & Time Tools',
    slug: 'date-time-tools',
    description: 'Convert Unix timestamps, plan across global time zones, and compute date spans.',
    icon: 'Clock',
    accentClass: 'text-violet-600 dark:text-violet-400',
  },
  {
    id: 'color-tools',
    name: 'Color Tools',
    slug: 'color-tools',
    description: 'Translate HEX, RGB, and HSL values and verify accessible WCAG color contrast.',
    icon: 'Palette',
    accentClass: 'text-blue-600 dark:text-blue-400',
  },
  {
    id: 'file-tools',
    name: 'File Tools',
    slug: 'file-tools',
    description: 'Encode files to Base64, verify SHA-256 checksums, and transform structured files.',
    icon: 'FileBox',
    accentClass: 'text-indigo-600 dark:text-indigo-400',
  },
];

export const CATEGORY_MAP: Record<string, CategoryDefinition> = Object.fromEntries(
  TOOL_CATEGORIES.map((category) => [category.id, category])
);
