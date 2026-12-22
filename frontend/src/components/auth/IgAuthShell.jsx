import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, MoreHorizontal, Sun, Moon, Monitor, RotateCcw } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { BRAND } from '../../config/brand';

// Clean mobile-native Instagram-style authentication shell.
// Renders full-bleed on mobile and centered with comfortable breathing room on desktop.
export function IgAuthShell({
  showBack = false,
  onBack,
  showMenu = true,
  onResetAccounts,
  bottomSlot,
  showBrandFooter = false,
  children,
}) {
  const { theme, setTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#FAF3EC] dark:bg-[#171619] text-[#171619] dark:text-[#FAF3EC] flex items-center justify-center sm:py-6 sm:px-4">
      <div className="w-full sm:max-w-[430px] min-h-screen sm:min-h-[820px] sm:max-h-[920px] flex flex-col justify-between bg-[#FAF3EC] dark:bg-[#1C1B1E] sm:rounded-[28px] sm:border sm:border-[#E5D9CF] sm:dark:border-[#2C2930] sm:shadow-2xl relative overflow-hidden">
        {/* Top bar */}
        <header className="h-14 px-3 flex items-center justify-between shrink-0 relative z-20">
          <div className="w-10">
            {showBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Go back"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#171619] dark:text-[#FAF3EC] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" strokeWidth={2} />
              </button>
            )}
          </div>

          <div className="relative" ref={menuRef}>
            {showMenu && (
              <button
                type="button"
                onClick={() => setMenuOpen((p) => !p)}
                aria-label="Options"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#171619] dark:text-[#FAF3EC] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>
            )}

            {menuOpen && (
              <div className="absolute right-0 mt-1 w-52 rounded-2xl bg-white dark:bg-[#28262B] border border-[#E5D9CF] dark:border-[#3A3640] shadow-xl py-1.5 z-50 animate-verve-in">
                <div className="px-3.5 py-1.5 text-[11px] font-medium text-[#6E5664] dark:text-[#A69AA2]">
                  Appearance
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTheme('light');
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2 text-xs hover:bg-[#FAF3EC] dark:hover:bg-[#333037] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Sun className="w-3.5 h-3.5" /> Light
                  </span>
                  {theme === 'light' && <span className="w-1.5 h-1.5 rounded-full bg-[#A83D68]" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTheme('dark');
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2 text-xs hover:bg-[#FAF3EC] dark:hover:bg-[#333037] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Moon className="w-3.5 h-3.5" /> Dark
                  </span>
                  {theme === 'dark' && <span className="w-1.5 h-1.5 rounded-full bg-[#D77F91]" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTheme('system');
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2 text-xs hover:bg-[#FAF3EC] dark:hover:bg-[#333037] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Monitor className="w-3.5 h-3.5" /> System
                  </span>
                  {theme === 'system' && <span className="w-1.5 h-1.5 rounded-full bg-[#A83D68]" />}
                </button>
                {onResetAccounts && (
                  <>
                    <div className="my-1 border-t border-[#E5D9CF] dark:border-[#3A3640]" />
                    <button
                      type="button"
                      onClick={() => {
                        onResetAccounts();
                        setMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-[#FAF3EC] dark:hover:bg-[#333037] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset saved profiles
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Scrollable screen body */}
        <main className="flex-1 px-5 pt-2 pb-4 flex flex-col overflow-y-auto no-scrollbar">
          {children}
        </main>

        {/* Bottom pinned action area matching Instagram mobile screens */}
        {(bottomSlot || showBrandFooter) && (
          <footer className="px-5 pt-2 pb-6 shrink-0 flex flex-col items-center gap-4">
            {bottomSlot && <div className="w-full">{bottomSlot}</div>}
            {showBrandFooter && (
              <div className="flex items-center gap-1.5 text-xs font-medium tracking-[0.16em] text-[#6E5664] dark:text-[#CFC6CB]">
                <span
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-base font-semibold tracking-[0.22em]"
                >
                  {BRAND.name}
                </span>
              </div>
            )}
          </footer>
        )}
      </div>
    </div>
  );
}
