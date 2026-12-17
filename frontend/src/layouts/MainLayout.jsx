import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import BrandMark from '../components/ui/BrandMark';
import CommandPalette from '../components/ui/CommandPalette';
import {
  LayoutDashboard,
  Boxes,
  FileSpreadsheet,
  IndianRupee,
  FileText,
  MessageSquare,
  Landmark,
  LifeBuoy,
  Wallet,
  Settings,
  ShieldCheck,
  Menu,
  X,
  Sun,
  Moon,
  Search,
  Bell,
} from 'lucide-react';

const MainLayout = ({ children }) => {
  const { theme, toggleTheme, userProfile, isSyncing } = useApp();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);

  const navSections = [
    {
      label: 'Operations',
      items: [
        { name: 'Overview', path: '/dashboard', icon: LayoutDashboard, group: 'Operations' },
        { name: 'Invoices', path: '/invoices', icon: FileSpreadsheet, group: 'Operations' },
        { name: 'Inventory', path: '/inventory', icon: Boxes, group: 'Operations' },
        { name: 'Finance', path: '/finance', icon: IndianRupee, group: 'Operations' },
        { name: 'Documents', path: '/documents', icon: FileText, group: 'Operations' },
      ],
    },
    {
      label: 'Advisory',
      items: [
        { name: 'Assistant', path: '/chat', icon: MessageSquare, group: 'Advisory' },
        { name: 'Schemes', path: '/schemes', icon: Landmark, group: 'Advisory' },
        { name: 'Wealth', path: '/wealth', icon: Wallet, group: 'Advisory' },
        { name: 'Support', path: '/support', icon: LifeBuoy, group: 'Advisory' },
      ],
    },
    {
      label: 'Workspace',
      items: [
        { name: 'Settings', path: '/settings', icon: Settings, group: 'Workspace' },
        ...(userProfile?.role === 'Admin'
          ? [{ name: 'Admin console', path: '/admin', icon: ShieldCheck, group: 'Workspace' }]
          : []),
      ],
    },
  ];

  const allItems = navSections.flatMap((section) => section.items);
  const activeItem =
    allItems.find(
      (item) =>
        item.path === location.pathname ||
        (item.path === '/dashboard' && location.pathname === '/')
    ) || { name: 'Overview', group: 'Operations' };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const businessName = userProfile?.businessId?.name || 'Apex Dynamics Enterprises';
  const gstin = userProfile?.businessId?.gstin || '33AAAAA1234A1Z5';
  const initials = `${userProfile?.firstName?.[0] || 'R'}${userProfile?.lastName?.[0] || 'K'}`.toUpperCase();

  const renderSidebarNav = (onNavigate) => (
    <div className="flex-1 overflow-y-auto px-3 pb-4">
      {navSections.map((section, idx) => (
        <div key={section.label} className={idx === 0 ? 'mt-4' : 'mt-6'}>
          <p className="px-3 mb-2 text-[12px] font-medium text-ink-muted">
            {section.label}
          </p>
          <nav aria-label={section.label} className="space-y-0.5">
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                location.pathname === item.path ||
                (item.path === '/dashboard' && location.pathname === '/');

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onNavigate}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex items-center gap-2.5 h-9 px-3 rounded-lg text-[14px] transition-colors duration-150 ease-unslop ${
                    isActive
                      ? 'bg-raised text-ink font-medium dark:shadow-inset-top border border-hairline'
                      : 'text-ink-secondary hover:bg-raised/60 hover:text-ink font-normal border border-transparent'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-accent"
                    />
                  )}
                  <span className="w-4 flex items-center justify-center shrink-0">
                    <Icon
                      className={`h-4 w-4 ${isActive ? 'text-accent' : 'text-ink-muted'}`}
                      strokeWidth={1.5}
                    />
                  </span>
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      ))}
    </div>
  );

  const renderSidebarFooter = () => (
    <div className="p-4 border-t border-hairline">
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-lg bg-accent-subtle border border-hairline flex items-center justify-center font-mono text-[12px] font-medium text-accent shrink-0">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium text-ink truncate">{businessName}</p>
          <p className="text-[11px] font-mono text-ink-muted truncate">{gstin}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-hairline bg-rail sticky top-0 h-screen z-20">
        <div className="h-14 flex items-center justify-between px-4 border-b border-hairline">
          <Link to="/" className="flex items-center gap-2.5 px-1">
            <BrandMark className="h-5 w-5 text-ink" />
            <span className="text-[16px] font-semibold tracking-tight text-ink">
              BizNest
            </span>
          </Link>
          <span className="text-[11px] font-mono text-ink-muted">MSME</span>
        </div>

        <div className="px-3 pt-3">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="w-full h-9 px-3 rounded-lg bg-surface border border-hairline hover:border-hairline-strong flex items-center justify-between text-[13px] text-ink-muted transition-colors duration-150 ease-unslop"
          >
            <span className="flex items-center gap-2">
              <Search className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
              <span>Search</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="kbd-key">⌘</kbd>
              <kbd className="kbd-key">K</kbd>
            </span>
          </button>
        </div>

        {renderSidebarNav()}
        {renderSidebarFooter()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50"
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] bg-rail border-r border-hairline flex flex-col h-full z-10">
            <div className="h-14 flex items-center justify-between px-4 border-b border-hairline">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2.5"
              >
                <BrandMark className="h-5 w-5 text-ink" />
                <span className="text-[16px] font-semibold tracking-tight text-ink">
                  BizNest
                </span>
              </Link>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-raised"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
            {renderSidebarNav(() => setSidebarOpen(false))}
            {renderSidebarFooter()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <header className="h-14 flex items-center justify-between px-6 border-b border-hairline bg-canvas sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-hairline text-ink-secondary hover:text-ink hover:bg-raised"
            >
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <div className="flex items-center gap-2 text-[13px] min-w-0">
              <span className="text-ink-muted hidden sm:inline">{activeItem.group}</span>
              <span className="text-ink-muted hidden sm:inline">/</span>
              <h1 className="font-medium text-ink truncate">{activeItem.name}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="md:hidden p-2 rounded-lg border border-hairline text-ink-secondary hover:text-ink hover:bg-raised transition-colors"
              aria-label="Search workspace"
            >
              <Search className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="h-9 w-9 rounded-lg border border-hairline bg-surface hover:bg-raised text-ink-secondary hover:text-ink flex items-center justify-center transition-colors duration-150 ease-unslop"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setAlertsOpen((prev) => !prev)}
                aria-label="View notifications"
                aria-expanded={alertsOpen}
                className="h-9 w-9 rounded-lg border border-hairline bg-surface hover:bg-raised text-ink-secondary hover:text-ink flex items-center justify-center transition-colors duration-150 ease-unslop relative"
              >
                <Bell className="h-4 w-4" strokeWidth={1.5} />
                <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-accent" />
              </button>

              {alertsOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl bg-surface border border-hairline shadow-float-light dark:shadow-none p-3 space-y-2 z-30">
                  <div className="flex items-center justify-between px-1 pb-1 border-b border-hairline">
                    <span className="text-[12px] font-medium text-ink">Alerts</span>
                    <span className="text-[11px] font-mono text-ink-muted">3 active</span>
                  </div>
                  <Link
                    to="/inventory"
                    onClick={() => setAlertsOpen(false)}
                    className="block p-2 rounded-lg hover:bg-raised transition-colors"
                  >
                    <p className="text-[12px] font-medium text-ink">Low stock: Heavy Duty Steel Roll</p>
                    <p className="text-[11px] text-ink-muted mt-0.5">4 coils left (min threshold 10)</p>
                  </Link>
                  <Link
                    to="/invoices"
                    onClick={() => setAlertsOpen(false)}
                    className="block p-2 rounded-lg hover:bg-raised transition-colors"
                  >
                    <p className="text-[12px] font-medium text-ink">2 overdue invoices</p>
                    <p className="text-[11px] text-ink-muted mt-0.5">INV-2026-0703, INV-2026-0704</p>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 py-6">
          {isSyncing ? (
            <div className="flex items-center justify-center h-64 text-[13px] text-ink-muted">
              Loading workspace...
            </div>
          ) : (
            <div key={location.pathname} className="animate-enter">
              {children}
            </div>
          )}
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        items={allItems}
      />
    </div>
  );
};

export default MainLayout;
