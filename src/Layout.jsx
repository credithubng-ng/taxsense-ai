import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { MessageSquare, LayoutDashboard, Shield, Calculator, Menu, X, ExternalLink, LogOut, Users } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = React.useState(null);
  const [authChecked, setAuthChecked] = React.useState(false);

  React.useEffect(() => {
    base44.auth.me().then(u => { setUser(u); setAuthChecked(true); }).catch(() => { setUser(null); setAuthChecked(true); });
  }, []);

  const isAdmin = user?.role === 'admin';
  const [menuOpen, setMenuOpen] = React.useState(false);

  const isPublicPage = currentPageName === 'Landing' || currentPageName === 'Onboarding';

  React.useEffect(() => {
    if (!authChecked || isPublicPage) return;
    if (!user) {
      window.location.href = createPageUrl('Landing');
    }
  }, [authChecked, user, isPublicPage]);

  if (isPublicPage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-8">
              <Link to={createPageUrl('Home')} className="flex items-center gap-2">
                <Shield className="w-8 h-8 text-emerald-600" />
                <span className="text-xl font-bold text-slate-900">TaxSense</span>
              </Link>
              <div className="hidden md:flex items-center gap-6">
                <Link
                  to={createPageUrl('Home')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                    currentPageName === 'Home'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span className="font-medium">Chat</span>
                </Link>
                <Link
                  to={createPageUrl('ConsultantDirectory')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                    currentPageName === 'ConsultantDirectory'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span className="font-medium">Consultants</span>
                </Link>
                <Link
                  to={createPageUrl('TaxCalculators')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                    currentPageName === 'TaxCalculators'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Calculator className="w-4 h-4" />
                  <span className="font-medium">Calculators</span>
                </Link>
                <a
                  href="https://taxpromax.firs.gov.ng"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span className="font-medium">File Taxes</span>
                </a>
                {isAdmin && (
                  <Link
                    to={createPageUrl('AdminDashboard')}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                      currentPageName === 'AdminDashboard'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span className="font-medium">Admin Dashboard</span>
                  </Link>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              {user && (
                <div className="flex items-center gap-3">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium text-slate-900">{user.full_name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                  {isAdmin && (
                    <span className="px-2 py-1 text-xs font-semibold text-emerald-700 bg-emerald-100 rounded-full hidden sm:inline">
                      Admin
                    </span>
                  )}
                  <button
                    onClick={() => base44.auth.logout()}
                    className="p-2 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
              {/* Hamburger button — mobile only */}
              <button
                className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                onClick={() => setMenuOpen(o => !o)}
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1">
            <Link
              to={createPageUrl('Home')}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                currentPageName === 'Home' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span className="font-medium">Chat</span>
            </Link>
            <Link
              to={createPageUrl('ConsultantDirectory')}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                currentPageName === 'ConsultantDirectory' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Users className="w-4 h-4" />
              <span className="font-medium">Consultants</span>
            </Link>
            <Link
              to={createPageUrl('TaxCalculators')}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                currentPageName === 'TaxCalculators' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span className="font-medium">Calculators</span>
            </Link>
            <a
              href="https://taxpromax.firs.gov.ng"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-slate-600 hover:bg-slate-50"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="font-medium">File Taxes</span>
            </a>
            {isAdmin && (
              <Link
                to={createPageUrl('AdminDashboard')}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                  currentPageName === 'AdminDashboard' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="font-medium">Admin Dashboard</span>
              </Link>
            )}
          </div>
        )}
      </nav>
      <main className={currentPageName === 'Home' ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'}>
        {children}
      </main>
    </div>
  );
}