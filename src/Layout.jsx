import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  Bot, Calculator, ChevronDown, LayoutDashboard, LogOut, Menu,
  MessageSquare, ShieldCheck, Users, X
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
