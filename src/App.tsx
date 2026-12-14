import { useEffect, useState } from 'react';
import { Columns2, Maximize2, Monitor, Palette, Smartphone } from 'lucide-react';
import { CustomerMobileApp } from './components/CustomerMobileApp';
import { CustomerPortal } from './components/CustomerPortal';
import { AndroidFrame, MonitorFrame } from './components/DeviceFrames';
import { EngineerMobileApp } from './components/EngineerMobileApp';
import { EngineerPortal } from './components/EngineerPortal';
import { StoreMobileApp } from './components/StoreMobileApp';
import { StorePortal } from './components/StorePortal';
import { StoreProvider } from './context/StoreContext';
import { PortalView } from './types';

type ShowcaseSurface =
  | 'customer_web'
  | 'customer_app'
  | 'store_web'
  | 'store_app'
  | 'engineer_app';

type AppTheme = 'cobalt' | 'emerald' | 'crimson' | 'amber' | 'teal';

const THEME_SWATCHES: { id: AppTheme; label: string; colorClass: string }[] = [
  { id: 'cobalt', label: 'Cobalt Blue', colorClass: 'bg-blue-700' },
  { id: 'emerald', label: 'Forest Emerald', colorClass: 'bg-emerald-700' },
  { id: 'crimson', label: 'Crimson Red', colorClass: 'bg-rose-700' },
  { id: 'amber', label: 'Burnt Amber', colorClass: 'bg-amber-700' },
  { id: 'teal', label: 'Ocean Teal', colorClass: 'bg-teal-700' },
];

function ShowcaseShell() {
  const [surface, setSurface] = useState<ShowcaseSurface>('customer_web');
  const [splitMode, setSplitMode] = useState(false);
  const [frameless, setFrameless] = useState(false);
  const [theme, setTheme] = useState<AppTheme>(() => {
    try {
      const saved = localStorage.getItem('deen_store_theme') as AppTheme | null;
      return saved && THEME_SWATCHES.some((t) => t.id === saved) ? saved : 'cobalt';
    } catch {
      return 'cobalt';
    }
  });

  const [splitWeb, setSplitWeb] = useState<'store_web' | 'customer_web'>('store_web');
  const [splitPhone, setSplitPhone] = useState<
    'customer_app' | 'store_app' | 'engineer_app'
  >('engineer_app');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('deen_store_theme', theme);
    } catch {
      // Ignore storage write error
    }
  }, [theme]);

  const handlePortalSwitch = (portal: PortalView) => {
    if (portal === 'customer') setSurface('customer_web');
    if (portal === 'store') setSurface('store_web');
    if (portal === 'engineer') setSurface('engineer_app');
  };

  if (frameless) {
    return (
      <div>
        <div className="bg-header-tint border-b border-slate-200 px-4 py-2 text-xs text-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold">Deen Store</span>
            <span className="text-white/70">Full-Screen Mode</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-label="App color theme">
              {THEME_SWATCHES.map((sw) => (
                <button
                  key={sw.id}
                  type="button"
                  title={sw.label}
                  aria-label={`Select ${sw.label} theme`}
                  onClick={() => setTheme(sw.id)}
                  className={`h-4 w-4 rounded-full ${sw.colorClass} transition-transform ${
                    theme === sw.id
                      ? 'scale-110 ring-2 ring-white ring-offset-1 ring-offset-slate-900'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setFrameless(false)}
              className="rounded-md bg-brand px-3 py-1 text-xs font-semibold text-white hover:bg-brand-hover"
            >
              Show Monitor &amp; Android Frames
            </button>
          </div>
        </div>
        {surface === 'store_web' || surface === 'store_app' ? (
          <StorePortal onSwitchPortal={handlePortalSwitch} />
        ) : surface === 'engineer_app' ? (
          <EngineerPortal onSwitchPortal={handlePortalSwitch} />
        ) : (
          <CustomerPortal onSwitchPortal={handlePortalSwitch} />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stage text-slate-900 flex flex-col transition-colors duration-200">
      {/* Top Showcase Control Bar */}
      <div className="border-b border-slate-300/80 bg-white">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3">
            <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
              Deen Store
            </span>
            <div className="hidden items-center gap-1.5 border-l border-slate-200 pl-3 sm:flex">
              <Palette className="h-3.5 w-3.5 text-slate-400" />
              {THEME_SWATCHES.map((sw) => (
                <button
                  key={sw.id}
                  type="button"
                  title={sw.label}
                  aria-label={`Theme: ${sw.label}`}
                  onClick={() => setTheme(sw.id)}
                  className={`h-4 w-4 rounded-full ${sw.colorClass} transition-transform ${
                    theme === sw.id
                      ? 'scale-110 ring-2 ring-slate-900 ring-offset-1'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* 5 Application Surfaces */}
          {!splitMode ? (
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setSurface('customer_web')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  surface === 'customer_web'
                    ? 'bg-white text-slate-900 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Monitor className="h-3.5 w-3.5 text-brand" />
                Customer Web
              </button>
              <button
                type="button"
                onClick={() => setSurface('customer_app')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  surface === 'customer_app'
                    ? 'bg-white text-slate-900 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5 text-brand" />
                Customer App
              </button>
              <button
                type="button"
                onClick={() => setSurface('store_web')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  surface === 'store_web'
                    ? 'bg-white text-slate-900 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Monitor className="h-3.5 w-3.5 text-brand" />
                Store Web
              </button>
              <button
                type="button"
                onClick={() => setSurface('store_app')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  surface === 'store_app'
                    ? 'bg-white text-slate-900 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5 text-brand" />
                Store App
              </button>
              <button
                type="button"
                onClick={() => setSurface('engineer_app')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  surface === 'engineer_app'
                    ? 'bg-white text-slate-900 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5 text-brand" />
                Engineer App
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <span className="px-1.5 text-[11px] font-medium text-slate-500">
                  Monitor:
                </span>
                <button
                  type="button"
                  onClick={() => setSplitWeb('customer_web')}
                  className={`rounded-md px-2 py-1 font-medium ${
                    splitWeb === 'customer_web'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Customer Web
                </button>
                <button
                  type="button"
                  onClick={() => setSplitWeb('store_web')}
                  className={`rounded-md px-2 py-1 font-medium ${
                    splitWeb === 'store_web'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Store Web
                </button>
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <span className="px-1.5 text-[11px] font-medium text-slate-500">
                  Android:
                </span>
                <button
                  type="button"
                  onClick={() => setSplitPhone('customer_app')}
                  className={`rounded-md px-2 py-1 font-medium ${
                    splitPhone === 'customer_app'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => setSplitPhone('store_app')}
                  className={`rounded-md px-2 py-1 font-medium ${
                    splitPhone === 'store_app'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Store
                </button>
                <button
                  type="button"
                  onClick={() => setSplitPhone('engineer_app')}
                  className={`rounded-md px-2 py-1 font-medium ${
                    splitPhone === 'engineer_app'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Engineer
                </button>
              </div>
            </div>
          )}

          {/* Layout & Mobile Theme Picker */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 sm:hidden">
              {THEME_SWATCHES.map((sw) => (
                <button
                  key={sw.id}
                  type="button"
                  aria-label={`Theme: ${sw.label}`}
                  onClick={() => setTheme(sw.id)}
                  className={`h-3.5 w-3.5 rounded-full ${sw.colorClass} ${
                    theme === sw.id ? 'ring-2 ring-slate-900' : 'opacity-70'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSplitMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                splitMode
                  ? 'border-brand bg-brand text-white'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              {splitMode ? 'Single View' : 'Split Live Demo'}
            </button>
            <button
              type="button"
              onClick={() => setFrameless(true)}
              title="Open frameless full viewport"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Full Screen</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hardware Device Stage */}
      <main className="mx-auto flex w-full max-w-[1480px] flex-1 items-start justify-center px-4 py-8 sm:px-6">
        {splitMode ? (
          <div className="grid w-full grid-cols-1 items-start gap-8 xl:grid-cols-12">
            <div className="xl:col-span-8">
              <MonitorFrame
                compact
                url={
                  splitWeb === 'store_web'
                    ? 'https://admin.deenstore.in/dispatch'
                    : 'https://shop.deenstore.in'
                }
                windowTitle={
                  splitWeb === 'store_web'
                    ? 'Store & Owner Website'
                    : 'Customer Website'
                }
              >
                {splitWeb === 'store_web' ? (
                  <StorePortal onSwitchPortal={handlePortalSwitch} embedded />
                ) : (
                  <CustomerPortal onSwitchPortal={handlePortalSwitch} embedded />
                )}
              </MonitorFrame>
            </div>
            <div className="xl:col-span-4">
              <AndroidFrame
                appLabel={
                  splitPhone === 'engineer_app'
                    ? 'Service Engineer App'
                    : splitPhone === 'store_app'
                      ? 'Store Manager App'
                      : 'Customer Mobile App'
                }
              >
                {splitPhone === 'engineer_app' ? (
                  <EngineerMobileApp />
                ) : splitPhone === 'store_app' ? (
                  <StoreMobileApp />
                ) : (
                  <CustomerMobileApp />
                )}
              </AndroidFrame>
            </div>
          </div>
        ) : (
          <div className="w-full">
            {surface === 'customer_web' && (
              <MonitorFrame
                url="https://shop.deenstore.in"
                windowTitle="Customer Website"
              >
                <CustomerPortal onSwitchPortal={handlePortalSwitch} embedded />
              </MonitorFrame>
            )}

            {surface === 'store_web' && (
              <MonitorFrame
                url="https://admin.deenstore.in/dispatch"
                windowTitle="Store & Owner Website"
              >
                <StorePortal onSwitchPortal={handlePortalSwitch} embedded />
              </MonitorFrame>
            )}

            {surface === 'customer_app' && (
              <AndroidFrame appLabel="Customer Mobile App">
                <CustomerMobileApp />
              </AndroidFrame>
            )}

            {surface === 'store_app' && (
              <AndroidFrame appLabel="Store & Owner Mobile App">
                <StoreMobileApp />
              </AndroidFrame>
            )}

            {surface === 'engineer_app' && (
              <AndroidFrame appLabel="Service Engineer Field App">
                <EngineerMobileApp />
              </AndroidFrame>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <ShowcaseShell />
    </StoreProvider>
  );
}
