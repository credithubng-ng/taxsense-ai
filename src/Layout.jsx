import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  ArrowLeft, Bot, Calculator, ChevronDown, LayoutDashboard, Loader2, LogOut, Menu,
  MessageSquare, ShieldAlert, ShieldCheck, Users, X
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useCountry, COUNTRIES } from '@/hooks/useCountry';

const NAV_ITEMS = [
  { page: 'Home', label: 'AI Adviser', icon: MessageSquare },
  { page: 'TaxCalculators', label: 'Calculators', icon: Calculator },
  { page: 'ConsultantDirectory', label: 'Experts', icon: Users },
];

function Brand({ compact = false }) {
  return (
    <Link to={createPageUrl('Home')} className="flex items-center gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
        <Bot className="h-5 w-5" />
      </span>
      {!compact && (
        <span>
          <span className="block font-semibold tracking-tight text-sidebar-foreground">TaxSense</span>
          <span className="block text-[10px] uppercase tracking-[0.18em] text-sidebar-foreground/55">Tax intelligence</span>
        </span>
      )}
    </Link>
  );
}

function AdminShell({ children, user }) {
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-800 bg-slate-950 text-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-300 text-slate-950">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300">Restricted workspace</p>
              <p className="mt-1 font-semibold">TaxSense Administration</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to={createPageUrl('Home')}
              className="hidden items-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 sm:inline-flex"
            >
              <ArrowLeft className="h-4 w-4" /> Return to user app
            </Link>
            <div className="hidden text-right lg:block">
              <p className="text-sm font-semibold">{user.full_name || 'Administrator'}</p>
              <p className="text-xs text-slate-400">{user.email}</p>
            </div>
            <button
              onClick={() => base44.auth.logout()}
              className="rounded-xl p-2.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>
      <div className="border-b border-amber-200 bg-amber-50">
        <div className="mx-auto flex max-w-7xl items-start gap-3 px-4 py-3 text-xs text-amber-950 sm:px-6 lg:px-8">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <p>This area contains restricted operational and applicant information. Administrative actions should be logged and performed only for an authorized purpose.</p>
        </div>
      </div>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = React.useState(null);
  const [authChecked, setAuthChecked] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [country, setCountry] = useCountry();

  React.useEffect(() => {
    base44.auth.me()
      .then(u => { setUser(u); setAuthChecked(true); })
      .catch(() => { setUser(null); setAuthChecked(true); });
  }, []);

  const isAdmin = user?.role === 'admin';
  const isPublicPage = currentPageName === 'Landing' || currentPageName === 'Onboarding';

  React.useEffect(() => {
    if (!authChecked || isPublicPage) return;
    if (!user) window.location.href = createPageUrl('Landing');
  }, [authChecked, user, isPublicPage]);

  if (isPublicPage) return <>{children}</>;

  if (currentPageName === 'AdminDashboard') {
    if (!authChecked) {
      return (
        <div className="grid min-h-screen place-items-center bg-slate-950 text-white">
          <div className="text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-amber-300" />
            <p className="mt-3 text-sm text-slate-400">Verifying administrator access…</p>
          </div>
        </div>
      );
    }

    if (!isAdmin) {
      return (
        <div className="grid min-h-screen place-items-center bg-slate-950 px-6 text-white">
          <div className="max-w-md text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-500/15 text-red-300">
              <ShieldAlert className="h-6 w-6" />
            </span>
            <h1 className="mt-6 text-2xl font-semibold">Administrator access required</h1>
            <p className="mt-3 leading-7 text-slate-400">Your account is not authorized to open the TaxSense administration workspace.</p>
            <Link to={createPageUrl('Home')} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950">
              <ArrowLeft className="h-4 w-4" /> Return to TaxSense
            </Link>
          </div>
        </div>
      );
    }

    return <AdminShell user={user}>{children}</AdminShell>;
  }

  const navItems = isAdmin
    ? [...NAV_ITEMS, { page: 'AdminDashboard', label: 'Admin', icon: LayoutDashboard }]
    : NAV_ITEMS;

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="px-6 py-7"><Brand /></div>
        <nav className="flex-1 space-y-1 px-3" aria-label="Main navigation">
          {navItems.map(({ page, label, icon: Icon }) => {
            const active = currentPageName === page;
            return (
              <Link
                key={page}
                to={createPageUrl(page)}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="m-4 rounded-2xl border border-sidebar-border bg-sidebar-accent/60 p-4">
          <div className="mb-2 flex items-center gap-2 text-sidebar-foreground">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-xs font-semibold">Guidance status</span>
          </div>
          <p className="text-xs leading-5 text-sidebar-foreground/60">
            Always confirm material decisions with a qualified tax professional.
          </p>
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl">
          <div className="flex h-20 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                className="rounded-xl border border-border bg-card p-2.5 md:hidden"
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="premium-label">Personal tax workspace</p>
                <p className="mt-1 font-semibold text-foreground">
                  {currentPageName === 'Home' ? 'AI Adviser' : currentPageName === 'TaxCalculators' ? 'Tax Calculators' : currentPageName === 'ConsultantDirectory' ? 'Verified Experts' : 'Administration'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <label className="relative hidden sm:block">
                <span className="sr-only">Jurisdiction</span>
                <select
                  value={country}
                  onChange={e => setCountry(e.target.value)}
                  className="appearance-none rounded-xl border border-border bg-card py-2.5 pl-3 pr-9 text-sm font-medium"
                >
                  {Object.values(COUNTRIES).map(c => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              </label>
              <div className="hidden text-right lg:block">
                <p className="text-sm font-semibold">{user?.full_name || 'TaxSense user'}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-xs font-semibold text-primary-foreground">
                {(user?.full_name || user?.email || 'TS').split(/\s|@/).slice(0, 2).map(v => v[0]).join('').toUpperCase()}
              </span>
              <button onClick={() => base44.auth.logout()} className="rounded-xl p-2.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" title="Sign out">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {menuOpen && (
          <div className="fixed inset-0 z-[60] md:hidden">
            <button className="absolute inset-0 bg-foreground/35 backdrop-blur-sm" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />
            <aside className="relative flex h-full w-72 flex-col bg-sidebar p-5 shadow-2xl">
              <div className="mb-8 flex items-center justify-between">
                <Brand />
                <button onClick={() => setMenuOpen(false)} className="rounded-lg p-2 text-sidebar-foreground"><X className="h-5 w-5" /></button>
              </div>
              <nav className="space-y-1">
                {navItems.map(({ page, label, icon: Icon }) => (
                  <Link key={page} to={createPageUrl(page)} onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${
                      currentPageName === page ? 'bg-sidebar-primary text-sidebar-primary-foreground' : 'text-sidebar-foreground/70'
                    }`}>
                    <Icon className="h-4 w-4" />{label}
                  </Link>
                ))}
              </nav>
            </aside>
          </div>
        )}

        <main className={currentPageName === 'Home' ? '' : 'mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-10'}>
          {children}
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-border bg-card/95 px-2 py-2 backdrop-blur md:hidden">
          {NAV_ITEMS.map(({ page, label, icon: Icon }) => (
            <Link key={page} to={createPageUrl(page)}
              className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-medium ${currentPageName === page ? 'text-primary' : 'text-muted-foreground'}`}>
              <Icon className="h-5 w-5" />{label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
