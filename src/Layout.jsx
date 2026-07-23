import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  ArrowLeft, Bot, BriefcaseBusiness, Calculator, ChevronDown, LayoutDashboard, Loader2,
  LogOut, Menu, MessageSquare, ShieldAlert, ShieldCheck, Users, X
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useCountry, COUNTRIES } from '@/hooks/useCountry';

const NAV_ITEMS = [
  { page: 'Home', label: 'AI tax adviser', icon: MessageSquare },
  { page: 'TaxCalculators', label: 'Tax calculators', icon: Calculator },
  { page: 'ConsultantDirectory', label: 'Find an expert', icon: Users },
  { page: 'PrivacyCentre', label: 'Privacy Centre', icon: ShieldCheck },
];

function TaxSenseWordmark({ inverse = false }) {
  return (
    <Link to={createPageUrl('Home')} className={`inline-flex items-center gap-3 font-bold no-underline ${inverse ? 'text-white' : 'text-[#0b0c0c]'}`}>
      <span className={`grid h-9 w-9 place-items-center border-2 ${inverse ? 'border-white' : 'border-[#0b0c0c]'}`}><Bot className="h-5 w-5" /></span>
      <span className="text-2xl">TaxSense</span>
    </Link>
  );
}

function AdminShell({ children, user }) {
  return (
    <div className="min-h-screen bg-[#f3f2f1]">
      <header className="border-b-[10px] border-[#ffdd00] bg-[#0b0c0c] text-white">
        <div className="gov-width-container flex min-h-20 items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-4">
            <span className="grid h-10 w-10 place-items-center border-2 border-[#ffdd00] text-[#ffdd00]"><ShieldAlert className="h-5 w-5" /></span>
            <div><p className="text-sm font-bold text-[#ffdd00]">Restricted access</p><p className="text-xl font-bold">TaxSense administration</p></div>
          </div>
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('Home')} className="hidden items-center gap-2 font-bold text-white underline hover:text-[#ffdd00] sm:inline-flex"><ArrowLeft className="h-4 w-4" />User service</Link>
            <span className="hidden text-sm lg:block">{user.email}</span>
            <button onClick={() => base44.auth.logout()} className="p-2 text-white hover:bg-[#505a5f]" title="Sign out"><LogOut className="h-5 w-5" /></button>
          </div>
        </div>
      </header>
      <div className="border-b border-[#b1b4b6] bg-white">
        <div className="gov-width-container flex items-start gap-3 py-4 text-sm">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
          <p>This workspace contains restricted operational and applicant information. Use it only for an authorised administrative purpose.</p>
        </div>
      </div>
      <main className="gov-width-container py-8">{children}</main>
    </div>
  );
}

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = React.useState(null);
  const [authChecked, setAuthChecked] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [hasConsultantAccess, setHasConsultantAccess] = React.useState(false);
  const [country, setCountry] = useCountry();

  React.useEffect(() => {
    base44.auth.me()
      .then(async u => {
        setUser(u);
        if (u.role !== 'admin') {
          try {
            const workspace = await base44.functions.invoke('getConsultantWorkspace');
            setHasConsultantAccess(Boolean(workspace?.hasAccess));
          } catch {
            setHasConsultantAccess(false);
          }
        }
        setAuthChecked(true);
      })
      .catch(() => { setUser(null); setAuthChecked(true); });
  }, []);

  const isAdmin = user?.role === 'admin';
  const isPublicPage = currentPageName === 'Landing' || currentPageName === 'Onboarding' || currentPageName === 'Auth' || currentPageName === 'Privacy';

  React.useEffect(() => {
    if (!authChecked || isPublicPage) return;
    if (!user) window.location.href = createPageUrl('Landing');
  }, [authChecked, user, isPublicPage]);

  if (isPublicPage) return <>{children}</>;

  if (currentPageName === 'AdminDashboard') {
    if (!authChecked) {
      return <div className="grid min-h-screen place-items-center bg-[#0b0c0c] text-white"><div className="text-center"><Loader2 className="mx-auto h-7 w-7 animate-spin text-[#ffdd00]" /><p className="mt-4">Checking administrator access</p></div></div>;
    }
    if (!isAdmin) {
      return (
        <div className="grid min-h-screen place-items-center bg-[#f3f2f1] px-4">
          <div className="max-w-xl border-t-[10px] border-[#d4351c] bg-white p-8">
            <h1 className="text-3xl font-bold">You do not have permission to access this page</h1>
            <p className="mt-5 text-lg">Your account is not authorised to use the TaxSense administration service.</p>
            <Link to={createPageUrl('Home')} className="premium-button mt-7"><ArrowLeft className="h-4 w-4" />Return to TaxSense</Link>
          </div>
        </div>
      );
    }
    return <AdminShell user={user}>{children}</AdminShell>;
  }

  const navItems = [
    ...NAV_ITEMS,
    ...(hasConsultantAccess ? [{ page: 'ConsultantWorkspace', label: 'Consultant workspace', icon: BriefcaseBusiness }] : []),
    ...(isAdmin ? [{ page: 'AdminDashboard', label: 'Administration', icon: LayoutDashboard }] : [])
  ];

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-[#0b0c0c] text-white">
        <div className="gov-width-container flex h-20 items-center justify-between gap-4">
          <TaxSenseWordmark inverse />
          <div className="flex items-center gap-4">
            <span className="hidden text-sm sm:inline">{user?.full_name || user?.email}</span>
            <button onClick={() => base44.auth.logout()} className="inline-flex items-center gap-2 font-bold text-white underline hover:text-[#ffdd00]"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sign out</span></button>
            <button onClick={() => setMenuOpen(v => !v)} className="p-2 md:hidden" aria-label="Toggle navigation">{menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}</button>
          </div>
        </div>
      </header>

      <div className="border-b border-[#b1b4b6] bg-[#f3f2f1]">
        <div className="gov-width-container flex min-h-16 flex-col justify-between gap-3 py-3 md:flex-row md:items-center">
          <nav className={`${menuOpen ? 'flex' : 'hidden'} flex-col gap-1 md:flex md:flex-row md:items-center md:gap-6`} aria-label="Service navigation">
            {navItems.map(({ page, label }) => (
              <Link key={page} to={createPageUrl(page)}
                className={`border-b-4 px-1 py-2 text-base font-bold no-underline ${currentPageName === page ? 'border-[#1d70b8] text-[#0b0c0c]' : 'border-transparent text-[#1d70b8] hover:underline'}`}>
                {label}
              </Link>
            ))}
          </nav>
          <label className="relative hidden md:block">
            <span className="sr-only">Tax jurisdiction</span>
            <select value={country} onChange={e => setCountry(e.target.value)} className="min-w-48 appearance-none border-2 border-[#0b0c0c] bg-white py-2 pl-3 pr-9 text-base">
              {Object.values(COUNTRIES).map(c => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4" />
          </label>
        </div>
      </div>

      <div className="border-b border-[#b1b4b6]">
        <div className="gov-width-container py-3 text-sm text-[#505a5f]">
          TaxSense is an independent service and is not affiliated with or endorsed by any government authority.
        </div>
      </div>

      <main className={currentPageName === 'Home' ? '' : 'gov-width-container py-8 sm:py-10'}>{children}</main>
    </div>
  );
}
