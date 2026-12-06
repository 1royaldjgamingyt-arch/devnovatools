import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { TOOL_CATEGORIES } from '../data/categories';
import { getRegistryTotals } from '../data/toolsRegistry';
import { InfoPageSlug, RouteView } from '../types/tools';

interface InfoPageProps {
  slug: InfoPageSlug;
  onNavigate: (route: RouteView) => void;
}

const PAGE_LABELS: Record<InfoPageSlug, string> = {
  about: 'About Us',
  contact: 'Contact Us',
  privacy: 'Privacy Policy',
  terms: 'Terms of Service',
  disclaimer: 'Disclaimer',
  'cookie-policy': 'Cookie Policy',
};

const ALL_INFO_LINKS: Array<{ slug: InfoPageSlug; label: string }> = [
  { slug: 'about', label: 'About Us' },
  { slug: 'contact', label: 'Contact Us' },
  { slug: 'privacy', label: 'Privacy Policy' },
  { slug: 'terms', label: 'Terms of Service' },
  { slug: 'disclaimer', label: 'Disclaimer' },
  { slug: 'cookie-policy', label: 'Cookie Policy' },
];

export const InfoPage: React.FC<InfoPageProps> = ({ slug, onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Tool Suggestion');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [draftReady, setDraftReady] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  useEffect(() => {
    setFormError(null);
    setDraftReady(false);
  }, [slug]);

  const totals = getRegistryTotals();
  const contactEmail = SITE_CONFIG.contactEmail;
  const gaConfigured = Boolean(SITE_CONFIG.ga4MeasurementId);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, route: RouteView) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(route);
  };

  const handlePrepareMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setFormError('Please enter your name, email address, and message before preparing your email.');
      setDraftReady(false);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address so we know where to reply.');
      setDraftReady(false);
      return;
    }
    setFormError(null);
    setDraftReady(true);
  };

  const formattedSubject = `[DevNovaTools · ${topic}] Message from ${name.trim() || 'Visitor'}`;
  const formattedBody = `Name: ${name.trim()}\nReply-To: ${email.trim()}\nTopic: ${topic}\n\nMessage:\n${message.trim()}`;
  const mailtoHref = `mailto:${encodeURIComponent(contactEmail)}?subject=${encodeURIComponent(
    formattedSubject
  )}&body=${encodeURIComponent(formattedBody)}`;

  const handleCopyEmail = async () => {
    await navigator.clipboard.writeText(contactEmail);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleCopyDraft = async () => {
    const fullText = `To: ${contactEmail}\nSubject: ${formattedSubject}\n\n${formattedBody}`;
    await navigator.clipboard.writeText(fullText);
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 1800);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
      >
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, { type: 'home' })}
          className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          Home
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-slate-900 dark:text-slate-200">{PAGE_LABELS[slug]}</span>
      </nav>

      <article className="mt-6">
        {/* ======================== 1. ABOUT US ======================== */}
        {slug === 'about' && (
          <div className="space-y-8">
            <header className="border-b border-slate-200 dark:border-slate-800 pb-6">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl [text-wrap:balance]">
                About DevNovaTools
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                Everything You Need. All in One Place. DevNovaTools is an independent, browser-first
                collection of free online utilities built for everyday clarity, speed, and privacy.
              </p>
            </header>

            <section className="space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                Why We Built DevNovaTools
              </h2>
              <p>
                Simple digital tasks—compressing a photo for a webpage, resizing an image to exact
                pixels, counting words in a draft, formatting a JSON payload, converting US imperial
                to metric units, or generating a secure random password—should take seconds. Too many
                utility sites interrupt those quick jobs with mandatory account sign-ups, export
                watermarks, slow server queues, or cluttered layouts.
              </p>
              <p>
                DevNovaTools brings essential utilities into one fast, consistent workspace that
                respects your time and device. Designed for users across the United States, United
                Kingdom, Canada, Australia, and worldwide, every available tool opens immediately and
                runs natively inside modern desktop and mobile browsers.
              </p>
            </section>

            <section aria-labelledby="about-highlights-heading">
              <h2 id="about-highlights-heading" className="sr-only">
                Platform Highlights
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
                <p className="font-mono text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
                  {totals.available}
                </p>
                <h3 className="mt-1 font-display text-sm font-bold text-slate-950 dark:text-white">
                  Live Browser Utilities
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Fully functional tools running locally via Canvas, Web Crypto, and native browser
                  APIs.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
                <p className="font-mono text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
                  {TOOL_CATEGORIES.length}
                </p>
                <h3 className="mt-1 font-display text-sm font-bold text-slate-950 dark:text-white">
                  Organized Categories
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Structured around a centralized tool registry engineered to grow cleanly to 100+
                  tools.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
                <p className="font-mono text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
                  $0
                </p>
                <h3 className="mt-1 font-display text-sm font-bold text-slate-950 dark:text-white">
                  Free &amp; No Sign-Up
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  No subscriptions, no login walls, and no watermarks on exported files.
                </p>
              </div>
              </div>
            </section>

            <section className="space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                Our Engineering &amp; Transparency Standards
              </h2>
              <p>
                We never publish simulated or non-functional tools. Any utility on our roadmap that
                is still in development is explicitly labeled <strong>Coming Soon</strong> until its
                accuracy, browser compatibility, and client-side privacy have been thoroughly tested.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="/tools"
                  onClick={(e) => handleLinkClick(e, { type: 'all-tools' })}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 whitespace-nowrap"
                >
                  Explore All Tools
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="/contact"
                  onClick={(e) => handleLinkClick(e, { type: 'page', slug: 'contact' })}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500/50 whitespace-nowrap"
                >
                  Contact Our Team
                </a>
              </div>
            </section>
          </div>
        )}

        {/* ======================== 2. CONTACT US ======================== */}
        {slug === 'contact' && (
          <div className="space-y-8">
            <header className="border-b border-slate-200 dark:border-slate-800 pb-6">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                Contact Us
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Have a suggestion for a new online utility, noticed a calculation edge case, or have
                a privacy or legal question? Reach out directly by email or use the message composer
                below to draft your note.
              </p>
            </header>

            {/* Configurable Direct Email Card */}
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-sm font-bold text-slate-950 dark:text-white">
                      Direct Contact Email
                    </h2>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-blue-600 dark:text-blue-400 break-all">
                      {contactEmail}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      For tool suggestions, bug reports, accessibility feedback, and legal inquiries.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500 whitespace-nowrap"
                  >
                    {copiedEmail ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedEmail ? 'Email Copied' : 'Copy Email'}
                  </button>
                  <a
                    href={`mailto:${encodeURIComponent(contactEmail)}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap"
                  >
                    Open Email Client
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </section>

            {/* Transparent Client-Side Message Composer */}
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-6 space-y-5">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Compose a Message
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Because DevNovaTools runs purely client-side without a backend mail server, this
                  form prepares a structured email locally in your browser so you can open it in your
                  email app or copy it to send directly. Nothing typed here is transmitted or stored
                  by DevNovaTools.
                </p>
              </div>

              <form onSubmit={handlePrepareMessage} noValidate className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setDraftReady(false);
                      }}
                      placeholder="Jordan Taylor"
                      className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Your Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setDraftReady(false);
                      }}
                      placeholder="jordan@example.com"
                      className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => {
                      setTopic(e.target.value);
                      setDraftReady(false);
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                  >
                    <option value="Tool Suggestion">Tool Suggestion</option>
                    <option value="Bug Report">Bug Report</option>
                    <option value="Accessibility Feedback">Accessibility Feedback</option>
                    <option value="Privacy or Legal Inquiry">Privacy or Legal Inquiry</option>
                    <option value="General Question">General Question</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      setDraftReady(false);
                    }}
                    placeholder="Describe the utility you would like added, or share details about an issue..."
                    className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 dark:text-red-400"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 whitespace-nowrap"
                  >
                    Prepare Email Message
                  </button>
                </div>
              </form>

              {draftReady && (
                <div className="rounded-xl border border-blue-500/30 bg-blue-500/8 p-5 space-y-3">
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">
                    Your email draft is ready to send
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    DevNovaTools has not submitted this message automatically. Use either button
                    below to send it via your preferred email client to{' '}
                    <span className="font-mono font-semibold">{contactEmail}</span>.
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      Open Pre-Filled Email App
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500 whitespace-nowrap"
                    >
                      {copiedDraft ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedDraft ? 'Formatted Draft Copied' : 'Copy Formatted Message'}
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* ======================== 3. PRIVACY POLICY ======================== */}
        {slug === 'privacy' && (
          <div className="space-y-7 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            <header className="border-b border-slate-200 dark:border-slate-800 pb-6">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                Privacy Policy
              </h1>
              <p className="mt-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                Effective Date: December 2026 · Applies to {SITE_CONFIG.url}
              </p>
            </header>

            <p>
              This Privacy Policy explains how <strong>DevNovaTools</strong> handles technical
              information, local browser processing, browser storage, and optional analytics when you
              visit our website or use our online utilities. We aim to be completely accurate about
              what happens on your device versus what standard web infrastructure processes.
            </p>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                1. Browser-Side Processing of Your Tool Inputs
              </h2>
              <p>
                All {totals.available} currently implemented utilities on DevNovaTools—spanning our
                Image, PDF, Text, Calculator, Developer, SEO, Unit Converter, Date &amp; Time,
                Color, and File suites—execute locally inside your web browser using built-in Web
                APIs (such as HTML5 Canvas, FileReader, TextEncoder, Intl, and Web Crypto) and
                client-side JavaScript libraries (including local PDF generation and rendering).
              </p>
              <p>
                Images, PDF documents, CSV/JSON files, text snippets, code, and generated passwords
                entered into these tools are processed in your device&apos;s memory and are not
                uploaded to a DevNovaTools backend server or stored in an application database.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                2. Standard Hosting &amp; Network Request Logs
              </h2>
              <p>
                DevNovaTools is delivered over static web hosting and edge CDN infrastructure (such
                as Vercel). When your browser requests web pages, stylesheets, or JavaScript bundles,
                the hosting provider and network edge nodes necessarily process standard HTTP request
                metadata—such as IP address, browser user-agent, requested path, referrer header, and
                timestamp—to route traffic securely, mitigate abuse, and maintain reliability.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                3. No User Accounts or Profiles
              </h2>
              <p>
                DevNovaTools does not offer user accounts, logins, or paid subscriptions, and does
                not collect names, billing details, or account passwords. If you email us directly
                using the address on our{' '}
                <a
                  href="/contact"
                  onClick={(e) => handleLinkClick(e, { type: 'page', slug: 'contact' })}
                  className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Contact Us
                </a>{' '}
                page, we receive only the information you choose to send in your email.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                4. Local Storage, Cookies &amp; Optional Analytics
              </h2>
              <p>
                DevNovaTools uses browser <code className="font-mono text-xs">localStorage</code>{' '}
                under a single key (<code className="font-mono text-xs">devnovatools-theme</code>)
                to remember whether you selected Dark or Light mode.
              </p>
              <p>
                Google Analytics 4 (GA4) support is built into the site as an optional configuration
                that activates only if a valid Measurement ID is configured by the site operator.
                Current deployment status:{' '}
                <strong className="text-slate-900 dark:text-white">
                  {gaConfigured
                    ? 'Google Analytics 4 is enabled with IP anonymization.'
                    : 'Google Analytics 4 is currently inactive (no Measurement ID configured).'}
                </strong>{' '}
                When active, GA4 collects aggregated usage statistics (such as page views, general
                device type, and approximate country) and may set first-party analytics cookies. For
                full technical details, please review our{' '}
                <a
                  href="/cookie-policy"
                  onClick={(e) => handleLinkClick(e, { type: 'page', slug: 'cookie-policy' })}
                  className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Cookie Policy
                </a>
                .
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                5. Third-Party Assets (Web Fonts)
              </h2>
              <p>
                To display consistent typography, your browser fetches font files from Google Fonts
                (<code className="font-mono text-xs">fonts.googleapis.com</code> and{' '}
                <code className="font-mono text-xs">fonts.gstatic.com</code>). Those requests are
                subject to Google&apos;s standard font delivery privacy practices.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                6. Your Controls &amp; Contact
              </h2>
              <p>
                You can clear browser local storage and cookies at any time through your browser
                privacy settings, or use browser content blockers to prevent analytics scripts from
                loading. For privacy questions, contact us at{' '}
                <a
                  href={`mailto:${encodeURIComponent(contactEmail)}`}
                  className="font-mono text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {contactEmail}
                </a>
                .
              </p>
            </section>
          </div>
        )}

        {/* ======================== 4. TERMS OF SERVICE ======================== */}
        {slug === 'terms' && (
          <div className="space-y-7 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            <header className="border-b border-slate-200 dark:border-slate-800 pb-6">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                Terms of Service
              </h1>
              <p className="mt-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                Effective Date: December 2026 · {SITE_CONFIG.name}
              </p>
            </header>

            <p>
              By accessing or using <strong>DevNovaTools</strong> ({SITE_CONFIG.url}), you agree to
              these Terms of Service. If you do not agree with these terms, please discontinue use
              of the website.
            </p>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                1. Permitted Usage
              </h2>
              <p>
                You may use all available DevNovaTools utilities free of charge for both personal
                and commercial tasks without creating an account, paying subscription fees, or
                including attribution. Outputs generated from your own files and inputs belong solely
                to you.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                2. User Responsibilities &amp; Acceptable Conduct
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  You are solely responsible for the legality, ownership, and copyright compliance of
                  any images, text, code, or files you process using our utilities.
                </li>
                <li>
                  You agree not to attempt to disrupt, overload, reverse-engineer hosting
                  infrastructure, or deploy automated scraping that degrades availability for other
                  visitors.
                </li>
                <li>
                  You are responsible for maintaining backups of original files and independently
                  verifying critical outputs before relying on them in production, legal, or
                  financial contexts.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                3. Service Availability &amp; Upcoming Tools
              </h2>
              <p>
                DevNovaTools is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo;
                basis. While we strive for reliable global uptime and broad browser compatibility, we
                do not guarantee uninterrupted service or error-free operation on every device or
                legacy browser.
              </p>
              <p>
                Utilities marked <strong>Coming Soon</strong> represent planned roadmap additions and
                carry no binding release schedule or guarantee of future availability. We reserve the
                right to update, improve, or discontinue individual tools at any time.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                4. Intellectual Property
              </h2>
              <p>
                The DevNovaTools brand name, logo, interface design, original documentation, and site
                source code are protected by applicable intellectual property laws. Nothing in these
                terms grants permission to republish the website as a competing clone.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                5. Limitation of Liability
              </h2>
              <p>
                To the maximum extent permitted by applicable law, DevNovaTools and its contributors
                shall not be liable for any direct, indirect, incidental, consequential, or data-loss
                damages arising from your use of, or inability to use, our utilities or outputs.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                6. Changes to These Terms
              </h2>
              <p>
                We may revise these Terms of Service periodically as DevNovaTools evolves. Continued
                use of the website after changes are published constitutes acceptance of the updated
                terms. Questions can be sent to{' '}
                <a
                  href={`mailto:${encodeURIComponent(contactEmail)}`}
                  className="font-mono text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {contactEmail}
                </a>
                .
              </p>
            </section>
          </div>
        )}

        {/* ======================== 5. DISCLAIMER ======================== */}
        {slug === 'disclaimer' && (
          <div className="space-y-7 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            <header className="border-b border-slate-200 dark:border-slate-800 pb-6">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                Disclaimer
              </h1>
              <p className="mt-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                Effective Date: December 2026 · {SITE_CONFIG.name}
              </p>
            </header>

            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/8 p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
                  aria-hidden="true"
                />
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  <strong>Important Verification Notice:</strong> All calculations, unit conversions,
                  date intervals, text metrics, and formatting results on DevNovaTools are provided
                  for general informational and everyday productivity purposes. Whenever accuracy is
                  material, you must independently verify outputs against authoritative sources.
                </p>
              </div>
            </div>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                1. Accuracy of Calculations &amp; Conversions
              </h2>
              <p>
                Although we carefully test formulas across our Percentage Calculator, Age Calculator,
                Unit Converter, Unix Timestamp Converter, Color Contrast Checker, and developer
                utilities, rounding behavior, regional measurement standards (such as US customary
                versus UK imperial units), time-zone rules, and browser floating-point arithmetic can
                affect edge-case precision.
              </p>
              <p>
                Do not rely exclusively on automated browser tools for high-stakes financial,
                accounting, tax, legal, medical, engineering, scientific, or regulatory decisions
                without independent verification by a qualified professional.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                2. File Processing &amp; Data Backups
              </h2>
              <p>
                Image compression, resizing, and format transformations run locally in your browser
                and may alter visual fidelity or strip image metadata depending on the selected
                format and quality setting. Always retain copies of your original files before
                replacing them with compressed or resized downloads.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                3. Security &amp; Password Management
              </h2>
              <p>
                Our Password Generator uses your browser&apos;s built-in{' '}
                <code className="font-mono text-xs">crypto.getRandomValues()</code> API to generate
                random passwords locally. However, overall account security also depends on your
                device integrity, browser security, and storing credentials safely in a trusted
                password manager.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                4. No Professional Advice
              </h2>
              <p>
                Nothing published on DevNovaTools constitutes legal, financial, tax, cybersecurity,
                or medical advice. Use of any tool or guide on this website is strictly at your own
                discretion and risk.
              </p>
            </section>
          </div>
        )}

        {/* ======================== 6. COOKIE POLICY ======================== */}
        {slug === 'cookie-policy' && (
          <div className="space-y-7 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            <header className="border-b border-slate-200 dark:border-slate-800 pb-6">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                Cookie Policy
              </h1>
              <p className="mt-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                Effective Date: December 2026 · {SITE_CONFIG.name}
              </p>
            </header>

            <p>
              This Cookie Policy documents the exact browser storage mechanisms, cookies, and
              optional analytics technologies used by <strong>DevNovaTools</strong>. We keep browser
              storage minimal and transparent.
            </p>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                1. Technologies Currently Used
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900">
                <table className="w-full min-w-[540px] text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-navy-950/60 text-slate-700 dark:text-slate-200">
                      <th className="px-4 py-3 font-semibold">Name / Identifier</th>
                      <th className="px-4 py-3 font-semibold">Type</th>
                      <th className="px-4 py-3 font-semibold">Purpose</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    <tr>
                      <td className="px-4 py-3 font-mono text-xs text-slate-900 dark:text-white">
                        devnovatools-theme
                      </td>
                      <td className="px-4 py-3">Browser localStorage (Preference)</td>
                      <td className="px-4 py-3">
                        Remembers your chosen Dark or Light display theme between visits so the
                        interface does not flash or reset.
                      </td>
                      <td className="px-4 py-3 font-medium text-emerald-700 dark:text-emerald-400">
                        Active
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono text-xs text-slate-900 dark:text-white">
                        _ga, _ga_*
                      </td>
                      <td className="px-4 py-3">First-party Cookies (Analytics)</td>
                      <td className="px-4 py-3">
                        Set by Google Analytics 4 solely to measure aggregated page views and site
                        performance when a Measurement ID is configured.
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-300">
                        {gaConfigured ? 'Active (Opt-in Config)' : 'Inactive by Default'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                2. What We Do Not Use
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>No authentication or login cookies:</strong> DevNovaTools has no user
                  accounts or session sign-in flows.
                </li>
                <li>
                  <strong>No cross-site advertising or retargeting trackers:</strong> We do not
                  inject third-party ad-network pixels or behavioral remarketing cookies.
                </li>
                <li>
                  <strong>No persistent tool file storage:</strong> Files and inputs processed in
                  our tools are never written into cookies or synced to remote tracking profiles.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                3. Managing &amp; Clearing Browser Storage
              </h2>
              <p>
                You can inspect, block, or delete cookies and <code className="font-mono text-xs">localStorage</code>{' '}
                entries at any time through your browser settings (Chrome, Safari, Firefox, or Edge
                under Privacy &amp; Site Data). Clearing site data will simply reset your DevNovaTools
                display theme back to the default Dark Navy mode without affecting access to any
                utility.
              </p>
              <p>
                To learn more about how we handle privacy and local execution, please also read our{' '}
                <a
                  href="/privacy"
                  onClick={(e) => handleLinkClick(e, { type: 'page', slug: 'privacy' })}
                  className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Privacy Policy
                </a>
                .
              </p>
            </section>
          </div>
        )}
      </article>

      {/* Cross-Navigation Across Company & Legal Pages */}
      <aside
        aria-label="Company and legal pages"
        className="mt-14 border-t border-slate-200 dark:border-slate-800 pt-8"
      >
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Company &amp; Legal Documentation
        </p>
        <nav aria-label="Legal navigation" className="mt-3 flex flex-wrap gap-2">
          {ALL_INFO_LINKS.map((item) => {
            const active = item.slug === slug;
            return (
              <a
                key={item.slug}
                href={`/${item.slug}`}
                onClick={(e) => handleLinkClick(e, { type: 'page', slug: item.slug })}
                aria-current={active ? 'page' : undefined}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 text-slate-700 dark:text-slate-300 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </aside>
    </div>
  );
};
