import { FAQItem, WhyFeature } from '../types/tools';

export const WHY_DEVNOVATOOLS_FEATURES: WhyFeature[] = [
  {
    id: 'free',
    title: '100% Free',
    description:
      'Every available utility is free to use without subscriptions, trial limits, paywalled exports, or watermarks.',
    metric: '$0 Forever',
    icon: 'BadgeDollarSign',
  },
  {
    id: 'no-account',
    title: 'No Account Required',
    description:
      'Skip sign-up forms, password resets, and marketing emails. Open a tool and finish your task immediately.',
    metric: '0 Forms',
    icon: 'UserX',
  },
  {
    id: 'privacy',
    title: 'Privacy Focused',
    description:
      'Tools run directly inside your browser using native Web APIs. Your images, documents, and text stay on your device.',
    metric: 'Local Execution',
    icon: 'ShieldCheck',
  },
  {
    id: 'fast',
    title: 'Fast Processing',
    description:
      'Zero upload queues or server round-trips. Calculations, formatting, and image optimizations complete in milliseconds.',
    metric: 'Instant Output',
    icon: 'Zap',
  },
  {
    id: 'mobile',
    title: 'Mobile Friendly',
    description:
      'Designed mobile-first with accessible touch targets and clean layouts across phones, tablets, and wide desktop screens.',
    metric: 'All Viewports',
    icon: 'Smartphone',
  },
  {
    id: 'easy',
    title: 'Easy to Use',
    description:
      'Clean, distraction-free workspaces with clear controls, live previews, and one-click copy or download actions.',
    metric: 'Zero Clutter',
    icon: 'SlidersHorizontal',
  },
];

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'faq-pricing',
    question: 'Is DevNovaTools genuinely free, or are features locked behind a subscription?',
    answer:
      'DevNovaTools is 100% free with no subscription tiers, no credit card prompts, and no watermarks added to exported files. Every tool marked Available can be used without usage limits.',
  },
  {
    id: 'faq-privacy',
    question: 'How does DevNovaTools protect my files and text privacy?',
    answer:
      'All currently available tools execute locally inside your web browser using client-side JavaScript, HTML5 Canvas, and Web Crypto APIs. Your images, JSON payloads, and text inputs are never uploaded to external servers or stored in a database.',
  },
  {
    id: 'faq-registration',
    question: 'Do I need to create an account or sign in to use the tools?',
    answer:
      'No registration or login is required. You can open any available utility, process your files or calculations, and download or copy the results right away. Only your preferred Dark/Light theme choice is stored locally in your browser.',
  },
  {
    id: 'faq-processing',
    question: 'How fast is file processing, and are there file size limits?',
    answer:
      'Because processing happens directly on your device rather than waiting in a remote server queue, most actions finish in fractions of a second. Practical file size limits depend only on your device memory and browser performance.',
  },
  {
    id: 'faq-devices',
    question: 'Which devices, browsers, and regions are supported?',
    answer:
      'DevNovaTools works across modern versions of Chrome, Safari, Firefox, and Edge on iOS, Android, macOS, Windows, and Linux. Our converters and calculators support international standards including US imperial, UK, Canadian, and Australian metric units.',
  },
  {
    id: 'faq-coming-soon',
    question: 'Why are some tools marked as Coming Soon?',
    answer:
      'We never ship placeholder or fake utilities. Tools marked Coming Soon are on our active engineering roadmap and will only switch to Available once they meet our client-side accuracy, speed, and privacy standards.',
  },
];
