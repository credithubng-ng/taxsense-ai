import React from 'react';
import { createPageUrl } from '@/utils';
import {
  ArrowRight, Bot, Calculator, Check, FileText, LockKeyhole,
  Menu, MessageSquare, ShieldCheck, Sparkles, Users, X
} from 'lucide-react';
import { base44 } from '@/api/base44Client';

const start = () => base44.auth.redirectToLogin(createPageUrl('Home'));

const FEATURES = [
  {
    icon: MessageSquare,
    label: 'Understand',
    title: 'Ask tax questions in plain English',
    copy: 'Get clear guidance with the applicable jurisdiction, tax year, assumptions and source references shown alongside the answer.'
  },
  {
    icon: Calculator,
    label: 'Calculate',
    title: 'See how the numbers are built',
    copy: 'Use guided calculators for PAYE, VAT, company tax, pensions and self-assessment with transparent breakdowns.'
  },
  {
    icon: Users,
    label: 'Resolve',
    title: 'Escalate to verified professionals',
    copy: 'When a situation needs human judgement, connect with a tax specialist whose credentials and expertise are clearly presented.'
  },
];

export default function Landing() {
  const [menuOpen, setMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/88 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground"><Bot className="h-5 w-5" /></span>
            <span>
              <span className="block font-semibold tracking-tight">TaxSense</span>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Tax intelligence</span>
            </span>
          </a>
          <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex" aria-label="Public navigation">
            <a href="#product" className="hover:text-foreground">Product</a>
            <a href="#trust" className="hover:text-foreground">Trust</a>
            <a href="#how-it-works" className="hover:text-foreground">How it works</a>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <button onClick={start} className="px-4 py-2 text-sm font-semibold">Sign in</button>
            <button onClick={start} className="premium-button py-2.5">Get started <ArrowRight className="h-4 w-4" /></button>
          </div>
          <button onClick={() => setMenuOpen(v => !v)} className="rounded-xl border border-border bg-card p-2.5 md:hidden" aria-label="Toggle menu">
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-border bg-background px-4 py-5 md:hidden">
            <div className="grid gap-2 text-sm font-medium">
              <a href="#product" onClick={() => setMenuOpen(false)} className="rounded-lg p-3">Product</a>
              <a href="#trust" onClick={() => setMenuOpen(false)} className="rounded-lg p-3">Trust</a>
              <a href="#how-it-works" onClick={() => setMenuOpen(false)} className="rounded-lg p-3">How it works</a>
              <button onClick={start} className="premium-button mt-2">Get started</button>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        <section className="relative px-4 pb-20 pt-36 sm:px-6 sm:pb-28 sm:pt-44 lg:px-8">
          <div className="absolute left-1/2 top-12 -z-10 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-accent/55 blur-3xl" />
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-4 py-2 text-xs font-semibold text-muted-foreground shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                AI guidance · Transparent calculations · Expert support
              </div>
              <h1 className="text-5xl font-semibold leading-[1.02] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
                Tax clarity for every <span className="text-primary">financial decision.</span>
              </h1>
              <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-muted-foreground sm:text-xl">
                Understand your obligations, explore estimates and prepare better questions for your adviser—all in one calm, intelligent workspace.
              </p>
              <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
                <button onClick={start} className="premium-button px-7 py-3.5">Start with TaxSense <ArrowRight className="h-4 w-4" /></button>
                <a href="#product" className="premium-button-secondary px-7 py-3.5">Explore the product</a>
              </div>
              <p className="mt-5 text-xs text-muted-foreground">Informational guidance and estimates—not a substitute for professional advice or statutory filing.</p>
            </div>

            <div className="mx-auto mt-16 max-w-5xl">
              <div className="premium-card overflow-hidden border-primary/15 bg-card/95 p-2 sm:p-3">
                <div className="overflow-hidden rounded-xl bg-primary text-primary-foreground">
                  <div className="flex items-center justify-between border-b border-primary-foreground/10 px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary-foreground/10"><Bot className="h-4 w-4" /></span>
                      <div><p className="text-sm font-semibold">Personal tax workspace</p><p className="text-xs text-primary-foreground/55">Nigeria · 2026</p></div>
                    </div>
                    <span className="rounded-full bg-primary-foreground/10 px-3 py-1.5 text-xs">Private session</span>
                  </div>
                  <div className="grid gap-6 p-6 lg:grid-cols-[1.15fr_.85fr] lg:p-8">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary-foreground/50">Ask TaxSense</p>
                      <h2 className="mt-4 max-w-lg text-3xl font-semibold tracking-tight">“How should I prepare for tax on salary and rental income?”</h2>
                      <div className="mt-7 rounded-xl bg-primary-foreground p-5 text-foreground">
                        <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-primary" />Guided answer</div>
                        <p className="mt-3 text-sm leading-6 text-muted-foreground">
                          I’ll separate each income source, identify the assumptions needed and show which rules apply before calculating an estimate.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {['Assumptions', 'Calculation', 'Sources'].map(x => <span key={x} className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground">{x}</span>)}
                        </div>
                      </div>
                    </div>
                    <div className="grid content-start gap-3">
                      {[
                        ['Estimated position', 'Review required', ShieldCheck],
                        ['Reliefs to check', '3 identified', Check],
                        ['Documents', '2 outstanding', FileText],
                      ].map(([label, value, Icon]) => (
                        <div key={label} className="rounded-xl border border-primary-foreground/10 bg-primary-foreground/[0.06] p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div><p className="text-xs text-primary-foreground/55">{label}</p><p className="mt-2 font-semibold">{value}</p></div>
                            <Icon className="h-4 w-4 text-primary-foreground/60" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="product" className="border-y border-border bg-card px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <p className="premium-label">One workspace, three ways forward</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">From uncertainty to a clear next step.</h2>
              <p className="mt-5 text-lg leading-8 text-muted-foreground">TaxSense is organized around what you are trying to accomplish, not around tax jargon.</p>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {FEATURES.map(({ icon: Icon, label, title, copy }, i) => (
                <article key={label} className="rounded-2xl border border-border bg-background p-7 transition-transform hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent text-accent-foreground"><Icon className="h-5 w-5" /></span>
                    <span className="text-xs font-semibold text-muted-foreground">0{i + 1}</span>
                  </div>
                  <p className="premium-label mt-8">{label}</p>
                  <h3 className="mt-3 text-xl font-semibold">{title}</h3>
                  <p className="mt-3 leading-7 text-muted-foreground">{copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="trust" className="px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="premium-label">Trust by design</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Serious questions deserve transparent answers.</h2>
              <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
                Every material answer should tell you which jurisdiction, tax year and assumptions it uses—and when human judgement is the safer next step.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                [ShieldCheck, 'Visible assumptions', 'Understand what the estimate depends on.'],
                [FileText, 'Source references', 'Follow the official basis for legal and rate-based guidance.'],
                [LockKeyhole, 'Privacy controls', 'Know what is stored and control your documents.'],
                [Users, 'Human escalation', 'Move uncertain cases to a qualified professional.'],
              ].map(([Icon, title, copy]) => (
                <div key={title} className="premium-card p-6">
                  <Icon className="h-5 w-5 text-primary" />
                  <h3 className="mt-5 font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="bg-primary px-4 py-20 text-primary-foreground sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/55">Start in minutes</p>
            <h2 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">Bring your question. Leave with a clearer next step.</h2>
            <button onClick={start} className="mt-9 inline-flex items-center gap-2 rounded-xl bg-primary-foreground px-7 py-3.5 text-sm font-semibold text-primary transition-transform hover:-translate-y-0.5">
              Create your workspace <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 text-sm text-muted-foreground sm:flex-row">
          <div><p className="font-semibold text-foreground">TaxSense</p><p className="mt-1">Independent tax intelligence for clearer decisions.</p></div>
          <div className="flex flex-wrap gap-5"><span>Privacy</span><span>Terms</span><span>Methodology</span><span>© 2026 TaxSense</span></div>
        </div>
      </footer>
    </div>
  );
}
