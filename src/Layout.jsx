import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  ArrowLeft, Bot, BriefcaseBusiness, Calculator, ChevronDown, LayoutDashboard, Loader2,
  Globe2, LogOut, MessageSquare, ShieldAlert, ShieldCheck, Users, X
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { AUTO_JURISDICTION, useCountry } from '@/hooks/useCountry';
import DisclaimerModal from '@/components/DisclaimerModal';

const NAV_ITEMS = [
  { page: 'Home', label: 'AI tax adviser', icon: MessageSquare },
  { page: 'TaxCalculators', label: 'Tax calculators', icon: Calculator },
  { page: 'ConsultantDirectory', label: 'Consultants', icon: Users },
  { page: 'PrivacyCentre', label: 'Privacy Centre', icon: ShieldCheck },
];

function MobileSelectOverlay() {
  const [selectNode, setSelectNode] = React.useState(null);
  const [options, setOptions] = React.useState([]);

  React.useEffect(() => {
    const openMobileSelect = event => {
      if (window.innerWidth >= 768) return;
      const select = event.target.closest?.('select');
      if (!select || select.disabled) return;
      event.preventDefault();
      event.stopPropagation();
      setSelectNode(select);
      setOptions(Array.from(select.options).map(option => ({
        label: option.label,
        value: option.value,
        disabled: option.disabled,
        selected: option.selected
      })));
    };

    document.addEventListener('pointerdown', openMobileSelect, true);
    return () => document.removeEventListener('pointerdown', openMobileSelect, true);
  }, []);

  React.useEffect(() => {
    if (!selectNode) return undefined;
    const closeOnResize = () => {
      if (window.innerWidth >= 768) setSelectNode(null);
    };
    const closeOnEscape = event => {
      if (event.key === 'Escape') setSelectNode(null);
    };
    window.addEventListener('resize', closeOnResize);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('resize', closeOnResize);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [selectNode]);

  const chooseOption = option => {
    if (!selectNode || option.disabled) return;
    const valueSetter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
    valueSetter?.call(selectNode, option.value);
    selectNode.dispatchEvent(new Event('input', { bubbles: true }));
    selectNode.dispatchEvent(new Event('change', { bubbles: true }));
    selectNode.focus();
    setSelectNode(null);
  };

  if (!selectNode) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end bg-[#15101c]/70 md:hidden" role="presentation" onClick={() => setSelectNode(null)}>
      <section
        className="max-h-[82dvh] w-full overflow-hidden rounded-t-3xl bg-background pb-[env(safe-area-inset-bottom)] text-foreground shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label={selectNode.getAttribute('aria-label') || selectNode.labels?.[0]?.innerText || 'Choose an option'}
        onClick={event => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="text-lg font-bold">{selectNode.labels?.[0]?.innerText?.split('\n')[0] || 'Choose an option'}</h2>
          <button type="button" onClick={() => setSelectNode(null)} className="rounded-xl p-2" aria-label="Close options"><X className="h-5 w-5" /></button>
        </div>
        <div className="max-h-[calc(82dvh_-_4rem_-_env(safe-area-inset-bottom))] overflow-y-auto p-3">
          {options.map(option => (
            <button
              type="button"
              key={`${option.value}-${option.label}`}
              disabled={option.disabled}
              onClick={() => chooseOption(option)}
              className={`flex min-h-12 w-full items-center justify-between rounded-xl px-4 py-3 text-left disabled:opacity-40 ${
                option.selected ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
              }`}
            >
              <span>{option.label}</span>
              {option.selected && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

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
    <div className="min-h-screen bg-[#f4f0eb]">
      <header className="border-b-4 border-[#ef8354] bg-[#241d2d] text-white">
        <div className="gov-width-container flex min-h-20 items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-4">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#3b2e47] text-[#ffad86]"><ShieldAlert className="h-5 w-5" /></span>
            <div><p className="text-sm font-semibold text-[#ffad86]">Restricted access</p><p className="text-xl font-bold">TaxSense administration</p></div>
          </div>
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('Home')} className="hidden items-center gap-2 font-semibold text-white hover:text-[#d8cff8] sm:inline-flex"><ArrowLeft className="h-4 w-4" />User workspace</Link>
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
  const [hasConsultantAccess, setHasConsultantAccess] = React.useState(false);
  const [country, setCountry, jurisdictions, jurisdictionMode] = useCountry();
  const navigate = useNavigate();
  const location = useLocation();
  const isChildPage = location.pathname !== '/';
  const [disclaimerAccepted, setDisclaimerAccepted] = React.useState(false);

  React.useEffect(() => {
    base44.auth.me()
      .then(async u => {
        setUser(u);
        setDisclaimerAccepted(localStorage.getItem(`taxsense_disclaimer_${u.id}`) === '1');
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

  if (isPublicPage) {
    return (
      <div className="min-h-screen pt-[env(safe-area-inset-top)]">
        {children}
        <MobileSelectOverlay />
      </div>
    );
  }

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
    return (
      <div className="min-h-screen pt-[env(safe-area-inset-top)]">
        <AdminShell user={user}>{children}</AdminShell>
        <MobileSelectOverlay />
      </div>
    );
  }

  const navItems = [
    ...NAV_ITEMS,
    { page: 'ConsultantApply', label: 'For consultants', icon: BriefcaseBusiness },
    ...(hasConsultantAccess ? [{ page: 'ConsultantWorkspace', label: 'Consultant workspace', icon: BriefcaseBusiness }] : []),
    ...(isAdmin ? [{ page: 'AdminDashboard', label: 'Administration', icon: LayoutDashboard }] : [])
  ];

  return (
    <div className="min-h-screen bg-background text-foreground pt-[env(safe-area-inset-top)] pb-[calc(4rem_+_env(safe-area-inset-bottom))] md:pb-0">
      <header className="bg-[#241d2d] text-white">
        <div className="gov-width-container flex h-20 items-center justify-between gap-4">
          <div className="flex items-center gap-1">
            {isChildPage && (
              <button type="button" onClick={() => navigate(-1)} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-xl text-white hover:bg-white/10 md:hidden" aria-label="Go back">
                <ArrowLeft className="h-6 w-6" />
              </button>
            )}
            <TaxSenseWordmark inverse />
          </div>
          <div className="flex items-center gap-4">
            <label className="relative md:hidden">
              <span className="sr-only">Tax jurisdiction</span>
              <Globe2 className="pointer-events-none absolute left-2.5 top-3 h-4 w-4 text-white/80" />
              <select
                value={jurisdictionMode === AUTO_JURISDICTION ? AUTO_JURISDICTION : country}
                onChange={event => setCountry(event.target.value)}
                className="max-w-[132px] appearance-none rounded-lg border border-white/25 bg-white/10 py-2.5 pl-8 pr-6 text-xs font-semibold text-white"
              >
                <option value={AUTO_JURISDICTION}>Automatic</option>
                {jurisdictions.map(item => <option key={item.code} value={item.code}>{item.flag} {item.name}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-3.5 h-3.5 w-3.5 text-white/80" />
            </label>
            <span className="hidden text-sm sm:inline">{user?.full_name || user?.email}</span>
            <button onClick={() => base44.auth.logout()} className="inline-flex items-center gap-2 font-semibold text-white hover:text-[#d8cff8]"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sign out</span></button>
          </div>
        </div>
      </header>

      <div className="hidden border-b border-border bg-card text-card-foreground md:block">
        <div className="gov-width-container flex flex-col justify-between gap-3 py-3 md:min-h-16 md:flex-row md:items-center">
          <nav className="flex flex-col gap-1 md:flex-row md:items-center md:gap-6" aria-label="Service navigation">
            {navItems.map(({ page, label }) => (
              <Link key={page} to={createPageUrl(page)}
                className={`border-b-2 px-1 py-2 text-sm font-semibold no-underline ${currentPageName === page ? 'border-[#6c4ee3] text-[#2a2521]' : 'border-transparent text-[#675f58] hover:text-[#5b3fd0]'}`}>
                {label}
              </Link>
            ))}
          </nav>
          <label className="relative hidden md:block">
            <span className="sr-only">Tax jurisdiction</span>
            <select
              value={jurisdictionMode === AUTO_JURISDICTION ? AUTO_JURISDICTION : country}
              onChange={e => setCountry(e.target.value)}
              className="min-w-48 appearance-none rounded-xl border border-[#cfc7be] bg-[#fbfaf7] py-2 pl-3 pr-9 text-sm"
            >
              <option value={AUTO_JURISDICTION}>◎ Automatic location</option>
              {jurisdictions.map(c => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4" />
          </label>
        </div>
      </div>

      {!disclaimerAccepted && (
        <div className="service-notice border-b">
          <div className="gov-width-container py-3 text-xs font-medium leading-5">
            TaxSense is independent, is not a government service and does not provide professional tax advice. Seek advice from any suitably qualified professional before acting.
          </div>
        </div>
      )}

      <main className={currentPageName === 'Home' ? '' : 'gov-width-container py-8 sm:py-10'}>{children}</main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] text-card-foreground shadow-[0_-8px_30px_rgba(36,29,45,0.16)] backdrop-blur md:hidden"
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map(({ page, icon: Icon }) => (
          <Link
            key={page}
            to={createPageUrl(page)}
            aria-current={currentPageName === page ? 'page' : undefined}
            className={`flex min-h-16 flex-col items-center justify-center gap-1 border-t-2 px-1 py-2 text-[11px] font-bold no-underline ${
              currentPageName === page ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'
            }`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span>{page === 'Home' ? 'AI Advisor' : page === 'TaxCalculators' ? 'Calculators' : page === 'ConsultantDirectory' ? 'Directory' : 'Privacy'}</span>
          </Link>
        ))}
      </nav>
      <DisclaimerModal
        open={!!user && !disclaimerAccepted}
        onAccept={() => {
          if (user) localStorage.setItem(`taxsense_disclaimer_${user.id}`, '1');
          setDisclaimerAccepted(true);
        }}
      />
      <MobileSelectOverlay />
    </div>
  );
}
