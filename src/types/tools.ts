export type CategoryId =
  | 'image-tools'
  | 'pdf-tools'
  | 'text-tools'
  | 'calculators'
  | 'developer-tools'
  | 'seo-tools'
  | 'converters'
  | 'date-time-tools'
  | 'color-tools'
  | 'file-tools';

export type ToolStatus = 'available' | 'coming-soon';

export type ToolIconName =
  | 'ImageDown'
  | 'FileText'
  | 'FileStack'
  | 'FileImage'
  | 'AlignLeft'
  | 'CaseSensitive'
  | 'Calendar'
  | 'Percent'
  | 'Braces'
  | 'Scaling'
  | 'ArrowLeftRight'
  | 'Clock'
  | 'Palette'
  | 'Globe'
  | 'FileCode'
  | 'FolderArchive'
  | 'Calculator'
  | 'Code2'
  | 'SearchCheck'
  | 'FileSpreadsheet'
  | 'KeyRound'
  | 'Regex'
  | 'Contrast'
  | 'Sparkles'
  | 'Coins'
  | 'FileBox'
  | 'Binary'
  | 'Link'
  | 'Shield'
  | 'Crop'
  | 'RotateCw'
  | 'Scissors'
  | 'ArrowUpDown'
  | 'ListFilter'
  | 'Repeat2'
  | 'Eraser'
  | 'Tag'
  | 'Receipt'
  | 'Landmark'
  | 'Utensils'
  | 'FileCode2'
  | 'Ruler'
  | 'Scale'
  | 'Thermometer'
  | 'Gauge'
  | 'HardDrive'
  | 'Hash'
  | 'Pipette'
  | 'Blend'
  | 'Timer'
  | 'CalendarRange'
  | 'Share2'
  | 'Network'
  | 'FileSearch';

export interface CategoryDefinition {
  id: CategoryId;
  name: string;
  slug: CategoryId;
  description: string;
  icon: ToolIconName;
  accentClass: string;
}

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  seoTitle?: string;
  seoDescription?: string;
  category: CategoryId;
  icon: ToolIconName;
  slug: string;
  popular: boolean;
  popularity: number;
  status: ToolStatus;
  recentlyAdded?: boolean;
  addedAt: string;
  keywords: string[];
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface WhyFeature {
  id: string;
  title: string;
  description: string;
  metric: string;
  icon: 'BadgeDollarSign' | 'UserX' | 'ShieldCheck' | 'Zap' | 'Smartphone' | 'SlidersHorizontal';
}

export type ThemeMode = 'dark' | 'light';

export type InfoPageSlug =
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'disclaimer'
  | 'cookie-policy';

export type RouteView =
  | { type: 'home' }
  | { type: 'all-tools'; initialQuery?: string; initialCategory?: CategoryId | 'all' }
  | { type: 'category'; slug: CategoryId }
  | { type: 'tool'; slug: string }
  | { type: 'page'; slug: InfoPageSlug }
  | { type: 'not-found'; attemptedPath: string };
