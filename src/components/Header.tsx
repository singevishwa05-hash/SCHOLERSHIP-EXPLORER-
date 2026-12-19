import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export type NavTab = 'discover' | 'database' | 'alerts' | 'overview' | 'admin';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  alertCount: number;
  onOpenMatcher: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'discover', label: 'Discover' },
  { id: 'database', label: 'All Schemes' },
  { id: 'alerts', label: 'Alerts' },
  { id: 'overview', label: 'Overview' },
  { id: 'admin', label: 'Admin' },
];

export function Header({
  activeTab,
  onSelectTab,
  alertCount,
  onOpenMatcher,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: NavTab) => {
    onSelectTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-ice-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('discover')}
          className="font-serif text-xl font-bold tracking-tight text-navy-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700 rounded-sm"
        >
          Scholarship Finder
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const suffix =
              item.id === 'alerts' && alertCount > 0 ? ` (${alertCount})` : '';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700 rounded-sm ${
                  isActive
                    ? 'text-navy-900 font-semibold'
                    : 'hover:text-navy-900'
                }`}
              >
                {item.label}
                {suffix && (
                  <span className="tabular-nums text-xs text-[#64748B] ml-0.5">
                    {suffix}
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-navy-900"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenMatcher();
            }}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-navy-950 bg-gold-500 hover:bg-gold-600 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900"
          >
            Match Profile
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-navy-900 rounded-md hover:bg-ice-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-ice-200 bg-white px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const suffix =
              item.id === 'alerts' && alertCount > 0 ? ` (${alertCount})` : '';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-ice-100 text-navy-900 font-semibold'
                    : 'text-[#475569] hover:bg-ice-50'
                }`}
              >
                {item.label}
                {suffix && <span className="tabular-nums ml-1">{suffix}</span>}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenMatcher();
            }}
            className="w-full mt-2 px-4 py-2.5 text-sm font-semibold text-navy-950 bg-gold-500 hover:bg-gold-600 rounded-md transition-colors"
          >
            Match Profile
          </button>
        </div>
      )}
    </header>
  );
}
