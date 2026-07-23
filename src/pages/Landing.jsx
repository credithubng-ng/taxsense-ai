import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowRight, Bot, Calculator, Menu, MessageSquare, Users, X } from 'lucide-react';

const start = () => window.location.assign(createPageUrl('Auth'));

export default function Landing() {
  const [menuOpen, setMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-white text-[#0b0c0c]">
      <header className="bg-[#0b0c0c] text-white">
        <div className="gov-width-container flex h-20 items-center justify-between">
          <a href="#top" className="inline-flex items-center gap-3 font-bold text-white no-underline">
            <span className="grid h-9 w-9 place-items-center border-2 border-white"><Bot className="h-5 w-5" /></span>
            <span className="text-2xl">TaxSense</span>
          </a>
          <div className="flex items-center gap-5">
            <nav className="hidden gap-6 md:flex" aria-label="Public navigation">
              <a href="#what-you-can-do" className="font-bold text-white underline hover:text-[#ffdd00]">What you can do</a>
              <a href="#how-it-works" className="font-bold text-white underline hover:text-[#ffdd00]">How it works</a>
              <a href="#help" className="font-bold text-white underline hover:text-[#ffdd00]">Help</a>
            </nav>
            <button onClick={() => setMenuOpen(v => !v)} className="p-2 md:hidden" aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
          </div>
        </div>
        {menuOpen && (
          <nav className="gov-width-container grid gap-1 border-t border-[#505a5f] py-4 md:hidden">
            <a href="#what-you-can-do" className="py-2 font-bold text-white underline">What you can do</a>
            <a href="#how-it-works" className="py-2 font-bold text-white underline">How it works</a>
            <a href="#help" className="py-2 font-bold text-white underline">Help</a>
          </nav>
        )}
      </header>

      <div className="bg-[#1d70b8] text-white">
        <div className="gov-width-container py-4">
          <p className="text-xl font-bold">Independent tax information and calculation service</p>
        </div>
      </div>

      <div className="border-b border-[#b1b4b6]">
        <div className="gov-width-container flex items-start gap-3 py-4 text-sm">
          <strong className="bg-[#1d70b8] px-2 py-0.5 text-white">BETA</strong>
          <p>This is a developing service. Your feedback will help us improve it.</p>
        </div>
      </div>

      <main id="top">
        <section className="gov-width-container grid gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <div>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">Understand your tax position and what to do next</h1>
            <p className="mt-7 max-w-2xl text-xl leading-8">
              Use TaxSense to ask questions, estimate tax and find professional support for Nigerian and UK tax matters.
            </p>
            <button onClick={start} className="premium-button mt-8 text-lg">Start now <ArrowRight className="h-5 w-5" /></button>
            <p className="gov-inset mt-8 max-w-2xl">TaxSense provides information and estimates. It does not replace statutory guidance, tax filings or advice from a qualified professional.</p>
          </div>
          <aside className="border-t-[10px] border-[#1d70b8] bg-[#f3f2f1] p-6">
            <h2 className="text-xl font-bold">Before you start</h2>
            <p className="mt-4">You may need:</p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>your income details</li>
              <li>records of eligible contributions or expenses</li>
              <li>the tax year you are asking about</li>
            </ul>
            <a href="#help" className="gov-link mt-5 inline-block">Get help using TaxSense</a>
          </aside>
        </section>

        <section id="what-you-can-do" className="border-y border-[#b1b4b6] bg-[#f3f2f1]">
          <div className="gov-width-container py-12 sm:py-16">
            <h2 className="text-3xl font-bold">What you can do</h2>
            <div className="mt-8 grid gap-8 md:grid-cols-3">
              {[
                [MessageSquare, 'Ask a tax question', 'Explain your situation in plain English and see the facts and assumptions used in the response.', 'Use the AI tax adviser'],
                [Calculator, 'Estimate tax', 'Use guided calculators and review a clear breakdown of the figures used.', 'View tax calculators'],
                [Users, 'Find professional help', 'Search approved consultant profiles by location and area of expertise.', 'Find a tax expert'],
              ].map(([Icon, title, copy, link]) => (
                <article key={title}>
                  <Icon className="h-8 w-8 text-[#1d70b8]" />
                  <h3 className="mt-4 text-2xl font-bold">{title}</h3>
                  <p className="mt-3 leading-7">{copy}</p>
                  <button onClick={start} className="gov-link mt-4 text-left font-bold">{link}</button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="gov-width-container py-12 sm:py-16">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-bold">How TaxSense works</h2>
            <ol className="mt-8 space-y-8">
              {[
                ['1', 'Choose your jurisdiction and tax year', 'Tax rules depend on where they apply and the relevant period.'],
                ['2', 'Provide the facts', 'Answer the questions shown and check that the assumptions are correct.'],
                ['3', 'Review the result and sources', 'Read the breakdown, limitations and recommended next step before relying on an estimate.'],
              ].map(([number, title, copy]) => (
                <li key={number} className="grid grid-cols-[48px_1fr] gap-4">
                  <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#0b0c0c] font-bold">{number}</span>
                  <div><h3 className="text-xl font-bold">{title}</h3><p className="mt-2 leading-7">{copy}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="help" className="border-t border-[#b1b4b6] bg-[#f3f2f1]">
          <div className="gov-width-container grid gap-8 py-12 md:grid-cols-2">
            <div><h2 className="text-3xl font-bold">Help and privacy</h2><p className="mt-4 leading-7">Do not upload documents containing information that is not needed for your question. Review files and remove unnecessary identifiers first.</p><Link to={createPageUrl('Privacy')} className="gov-link mt-4 inline-block">Read the privacy notice</Link></div>
            <div className="border-l-[5px] border-[#1d70b8] pl-5">
              <h3 className="text-xl font-bold">This is not a government service</h3>
              <p className="mt-3 leading-7">TaxSense is independent and is not affiliated with or endorsed by HMRC, the Nigeria Revenue Service or any other government body.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-[10px] border-[#1d70b8] bg-[#f3f2f1]">
        <div className="gov-width-container py-10">
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <Link to={createPageUrl('Privacy')} className="gov-link">Privacy</Link>
            <a href="#help" className="gov-link">Accessibility</a>
            <a href="#help" className="gov-link">Terms and conditions</a>
            <a href="#help" className="gov-link">Contact</a>
          </div>
          <p className="mt-8 text-sm text-[#505a5f]">© 2026 TaxSense. Independent tax information service.</p>
        </div>
      </footer>
    </div>
  );
}
