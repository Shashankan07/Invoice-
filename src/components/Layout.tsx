import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, FileText, Users, Settings as SettingsIcon, Download } from 'lucide-react';
import { useState, useEffect } from 'react';

import { Logo } from './Logo';

export default function Layout() {
  const location = useLocation();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      alert("App can't be installed right now. It might already be installed or your browser doesn't support it.");
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: Home },
    { name: 'Invoices', path: '/invoices', icon: FileText },
    { name: 'Customers', path: '/customers', icon: Users },
    { name: 'Settings', path: '/settings', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      {/* Sidebar - Hidden on print */}
      <aside className="w-[240px] bg-slate-900 text-white flex flex-col shrink-0 border-r border-slate-200 print:hidden">
        <div className="p-5 font-bold text-lg tracking-tight mb-4 flex items-center justify-center">
          <Logo className="h-12" />
        </div>
        <nav className="flex-1 px-5 space-y-2">
          <div className="text-xs uppercase text-slate-500 font-bold tracking-widest mb-4">Menu</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center space-x-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-slate-300 hover:text-white opacity-70 hover:opacity-100'
                }`}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </Link>
            )
          })}
        </nav>
        <div className="p-5">
          {deferredPrompt ? (
            <button 
              onClick={handleInstallClick}
              className="w-full relative group overflow-hidden rounded-lg bg-blue-600 p-[1px]"
            >
              <div className="relative bg-slate-900/40 backdrop-blur-sm rounded-md p-4 transition-all group-hover:bg-transparent">
                <div className="flex items-center space-x-3 mb-2">
                  <Download size={18} className="text-blue-400 group-hover:text-white transition-colors" />
                  <span className="font-bold text-sm text-white">Install App</span>
                </div>
                <p className="text-xs text-slate-300 text-left">Get the free desktop & mobile app for quick offline access.</p>
              </div>
            </button>
          ) : (
            <div className="p-4 bg-slate-800 rounded-lg text-xs">
              <p className="mb-2 font-semibold text-blue-400 flex items-center gap-2">
                 <Download size={14} /> PWA Details
              </p>
              <p className="opacity-80 text-slate-300 mb-3 block">
                To install, you must open the app in a new tab.
              </p>
              <a 
                href={window.location.href} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-400 font-bold hover:underline"
              >
                Open in New Tab ↗
              </a>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden print:h-auto print:overflow-visible">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center px-6 shrink-0 print:hidden justify-between">
          <h1 className="text-lg font-semibold text-slate-900 capitalize">
            {location.pathname === '/' ? 'Dashboard' : location.pathname.split('/')[1]}
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-400 italic">Smart Search Enabled</span>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-6 print:p-0 print:overflow-visible">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
