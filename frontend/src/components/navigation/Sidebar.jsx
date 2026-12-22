import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Search,
  Compass,
  Clapperboard,
  MessageCircle,
  Heart,
  PlusSquare,
  Menu,
  Settings,
  Activity,
  Bookmark,
  Sun,
  Moon,
  Monitor,
  AlertCircle,
  RefreshCw,
  LogOut,
  ChevronLeft,
  Image as ImageIcon,
  Radio,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { VerveLogo } from '../common/VerveLogo';
import { Avatar } from '../common/Avatar';
import { SearchDrawer } from './SearchDrawer';
import { NotificationsDrawer } from './NotificationsDrawer';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

// Instagram-inspired desktop Sidebar:
// - Full 244px width on xl screens with labels
// - Auto-collapses smoothly to 76px icon rail when Search or Notifications drawer is open
// - Includes Create popover (Post / Reel / Story / Live) and More menu (Appearance & Switch account sub-views)
export function Sidebar() {
  const { currentUser, unreadNotificationsCount, unreadMessagesCount } = useApp();
  const { accounts, switchAccount, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const [activeDrawer, setActiveDrawer] = useState(null); // null | 'search' | 'notifications'
  const [createOpen, setCreateOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [moreView, setMoreView] = useState('main'); // main | appearance | switch

  const wrapperRef = useRef(null);
  const isCollapsed = Boolean(activeDrawer);

  // Close drawers & popovers on Escape or outside click
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setActiveDrawer(null);
        setCreateOpen(false);
        setMoreOpen(false);
        setMoreView('main');
      }
    };
    const onOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setCreateOpen(false);
        setMoreOpen(false);
        setMoreView('main');
        setActiveDrawer(null);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
    };
  }, []);

  const toggleDrawer = (name) => {
    setCreateOpen(false);
    setMoreOpen(false);
    setActiveDrawer((prev) => (prev === name ? null : name));
  };

  const handleLogout = () => {
    logout();
    setMoreOpen(false);
    toast.success('Signed out of VERVE');
    navigate('/');
  };

  const baseItemClass = (isActive) =>
    `relative flex items-center ${
      isCollapsed ? 'justify-center' : 'justify-center xl:justify-start'
    } gap-4 px-3 h-12 rounded-xl text-[15px] whitespace-nowrap shrink-0 transition-colors cursor-pointer w-full ${
      isActive
        ? 'font-bold text-[#481C37] dark:text-[#FAF3EC] bg-[#EDE3DA]/75 dark:bg-[#262329]'
        : 'font-normal text-[#2D1824] dark:text-[#E5DCE0] hover:bg-[#EDE3DA]/55 dark:hover:bg-[#221F26]'
    }`;

  return (
    <div ref={wrapperRef}>
      <aside
        className={`hidden md:flex fixed top-0 left-0 h-screen flex-col justify-between px-3 py-6 bg-[#FAF3EC] dark:bg-[#171619] border-r border-[#E5D9CF] dark:border-[#2A252D] z-50 transition-[width] duration-200 ${
          isCollapsed ? 'w-[76px]' : 'w-[76px] xl:w-[244px]'
        }`}
      >
        {/* Top brand mark + main links */}
        <div className="flex flex-col gap-6">
          <NavLink
            to="/feed"
            onClick={() => setActiveDrawer(null)}
            className={`px-2 flex items-center ${
              isCollapsed ? 'justify-center' : 'justify-center xl:justify-start'
            }`}
          >
            <div className={isCollapsed ? 'hidden' : 'hidden xl:block'}>
              <VerveLogo size="md" />
            </div>
            <div className={isCollapsed ? 'block' : 'xl:hidden'}>
              <VerveLogo size="sm" />
            </div>
          </NavLink>

          <nav className="flex flex-col gap-1" aria-label="Primary sidebar">
            {/* Home */}
            <NavLink
              to="/feed"
              end
              onClick={() => setActiveDrawer(null)}
              className={({ isActive }) => baseItemClass(isActive && !activeDrawer)}
            >
              {({ isActive }) => (
                <>
                  <Home
                    className="w-6 h-6 shrink-0"
                    strokeWidth={isActive && !activeDrawer ? 2.5 : 1.8}
                  />
                  {!isCollapsed && <span className="hidden xl:inline">Home</span>}
                </>
              )}
            </NavLink>

            {/* Search (slide-out drawer) */}
            <button
              type="button"
              onClick={() => toggleDrawer('search')}
              className={baseItemClass(activeDrawer === 'search')}
              aria-expanded={activeDrawer === 'search'}
            >
              <Search
                className="w-6 h-6 shrink-0"
                strokeWidth={activeDrawer === 'search' ? 2.6 : 1.8}
              />
              {!isCollapsed && <span className="hidden xl:inline">Search</span>}
            </button>

            {/* Explore */}
            <NavLink
              to="/explore"
              onClick={() => setActiveDrawer(null)}
              className={({ isActive }) => baseItemClass(isActive && !activeDrawer)}
            >
              {({ isActive }) => (
                <>
                  <Compass
                    className="w-6 h-6 shrink-0"
                    strokeWidth={isActive && !activeDrawer ? 2.5 : 1.8}
                  />
                  {!isCollapsed && <span className="hidden xl:inline">Explore</span>}
                </>
              )}
            </NavLink>

            {/* Reels */}
            <NavLink
              to="/reels"
              onClick={() => setActiveDrawer(null)}
              className={({ isActive }) => baseItemClass(isActive && !activeDrawer)}
            >
              {({ isActive }) => (
                <>
                  <Clapperboard
                    className="w-6 h-6 shrink-0"
                    strokeWidth={isActive && !activeDrawer ? 2.5 : 1.8}
                  />
                  {!isCollapsed && <span className="hidden xl:inline">Reels</span>}
                </>
              )}
            </NavLink>

            {/* Messages */}
            <NavLink
              to="/messages"
              onClick={() => setActiveDrawer(null)}
              className={({ isActive }) => baseItemClass(isActive && !activeDrawer)}
            >
              {({ isActive }) => (
                <>
                  <div className="relative shrink-0">
                    <MessageCircle
                      className="w-6 h-6"
                      strokeWidth={isActive && !activeDrawer ? 2.5 : 1.8}
                    />
                    {unreadMessagesCount > 0 && (
                      <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#A83D68] text-[#FAF3EC] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                        {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
                      </span>
                    )}
                  </div>
                  {!isCollapsed && <span className="hidden xl:inline">Messages</span>}
                </>
              )}
            </NavLink>

            {/* Notifications (slide-out drawer) */}
            <button
              type="button"
              onClick={() => toggleDrawer('notifications')}
              className={baseItemClass(activeDrawer === 'notifications')}
              aria-expanded={activeDrawer === 'notifications'}
            >
              <div className="relative shrink-0">
                <Heart
                  className="w-6 h-6"
                  strokeWidth={activeDrawer === 'notifications' ? 2.6 : 1.8}
                />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-[#A83D68] ring-2 ring-[#FAF3EC] dark:ring-[#171619]" />
                )}
              </div>
              {!isCollapsed && <span className="hidden xl:inline">Notifications</span>}
            </button>

            {/* Create popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setActiveDrawer(null);
                  setMoreOpen(false);
                  setCreateOpen((v) => !v);
                }}
                className={baseItemClass(createOpen)}
                aria-expanded={createOpen}
              >
                <PlusSquare className="w-6 h-6 shrink-0" strokeWidth={createOpen ? 2.5 : 1.8} />
                {!isCollapsed && <span className="hidden xl:inline">Create</span>}
              </button>

              {createOpen && (
                <div className="absolute left-0 top-14 w-52 rounded-2xl bg-white dark:bg-[#262429] border border-[#E5D9CF] dark:border-[#3A3540] shadow-2xl py-1.5 z-50 animate-verve-in">
                  {[
                    { label: 'Post', icon: ImageIcon, path: '/create?type=post' },
                    { label: 'Reel', icon: Clapperboard, path: '/create?type=reel' },
                    { label: 'Story', icon: Sparkles, path: '/create?type=story' },
                    { label: 'Live video', icon: Radio, path: '/create?type=live' },
                  ].map(({ label, icon: Icon, path }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setCreateOpen(false);
                        navigate(path);
                      }}
                      className="w-full px-4 py-2.5 flex items-center justify-between text-sm hover:bg-[#FAF3EC] dark:hover:bg-[#322F36] cursor-pointer"
                    >
                      <span>{label}</span>
                      <Icon className="w-4 h-4 text-[#6E5664] dark:text-[#C5B3BC]" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Profile */}
            <NavLink
              to={`/profile/${currentUser.username}`}
              onClick={() => setActiveDrawer(null)}
              className={({ isActive }) => baseItemClass(isActive && !activeDrawer)}
            >
              {({ isActive }) => (
                <>
                  <Avatar
                    user={currentUser}
                    size="xs"
                    className={
                      isActive && !activeDrawer
                        ? 'ring-2 ring-[#481C37] dark:ring-[#FAF3EC] rounded-full'
                        : ''
                    }
                  />
                  {!isCollapsed && <span className="hidden xl:inline">Profile</span>}
                </>
              )}
            </NavLink>
          </nav>
        </div>

        {/* Bottom More menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setActiveDrawer(null);
              setCreateOpen(false);
              setMoreView('main');
              setMoreOpen((v) => !v);
            }}
            className={baseItemClass(moreOpen)}
            aria-expanded={moreOpen}
          >
            <Menu className="w-6 h-6 shrink-0" strokeWidth={moreOpen ? 2.5 : 1.8} />
            {!isCollapsed && <span className="hidden xl:inline">More</span>}
          </button>

          {moreOpen && (
            <div className="absolute bottom-14 left-0 w-64 rounded-2xl bg-white dark:bg-[#262429] border border-[#E5D9CF] dark:border-[#3A3540] shadow-2xl py-2 z-50 animate-verve-in">
              {moreView === 'main' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      navigate('/settings');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-[#FAF3EC] dark:hover:bg-[#322F36] cursor-pointer text-left"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      navigate('/settings?tab=activity');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-[#FAF3EC] dark:hover:bg-[#322F36] cursor-pointer text-left"
                  >
                    <Activity className="w-4 h-4" />
                    Your activity
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      navigate('/saved');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-[#FAF3EC] dark:hover:bg-[#322F36] cursor-pointer text-left"
                  >
                    <Bookmark className="w-4 h-4" />
                    Saved
                  </button>
                  <button
                    type="button"
                    onClick={() => setMoreView('appearance')}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-[#FAF3EC] dark:hover:bg-[#322F36] cursor-pointer text-left"
                  >
                    {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    Switch appearance
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      toast.info('Report a problem connects to backend support in a later phase.');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-[#FAF3EC] dark:hover:bg-[#322F36] cursor-pointer text-left"
                  >
                    <AlertCircle className="w-4 h-4" />
                    Report a problem
                  </button>

                  <div className="my-1.5 border-t border-[#E5D9CF] dark:border-[#3A3540]" />

                  <button
                    type="button"
                    onClick={() => setMoreView('switch')}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-[#FAF3EC] dark:hover:bg-[#322F36] cursor-pointer text-left"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Switch accounts
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-rose-600 dark:text-rose-400 hover:bg-[#FAF3EC] dark:hover:bg-[#322F36] cursor-pointer text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Log out
                  </button>
                </>
              )}

              {moreView === 'appearance' && (
                <div>
                  <div className="flex items-center gap-2 px-3 py-2 border-b border-[#E5D9CF] dark:border-[#3A3540] mb-1">
                    <button
                      type="button"
                      onClick={() => setMoreView('main')}
                      aria-label="Back"
                      className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-semibold">Switch appearance</span>
                  </div>
                  {[
                    { id: 'light', label: 'Light mode', icon: Sun },
                    { id: 'dark', label: 'Dark mode', icon: Moon },
                    { id: 'system', label: 'System theme', icon: Monitor },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTheme(id)}
                      className="w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-[#FAF3EC] dark:hover:bg-[#322F36] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        {label}
                      </span>
                      {theme === id && (
                        <span className="w-2 h-2 rounded-full bg-[#A83D68]" />
                      )}
                    </button>
                  ))}
                </div>
              )}

              {moreView === 'switch' && (
                <div>
                  <div className="flex items-center gap-2 px-3 py-2 border-b border-[#E5D9CF] dark:border-[#3A3540] mb-1">
                    <button
                      type="button"
                      onClick={() => setMoreView('main')}
                      aria-label="Back"
                      className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-semibold">Switch accounts</span>
                  </div>
                  {accounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        switchAccount(acc.id);
                        setMoreOpen(false);
                        toast.success(`Switched to @${acc.username}`);
                      }}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 hover:bg-[#FAF3EC] dark:hover:bg-[#322F36] cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar user={acc} size="sm" />
                        <div className="text-left min-w-0">
                          <div className="text-sm font-medium truncate">{acc.username}</div>
                          <div className="text-xs text-[#6E5664] dark:text-[#A69AA2] truncate">
                            {acc.fullName}
                          </div>
                        </div>
                      </div>
                      {acc.id === currentUser.id && (
                        <span className="w-2 h-2 rounded-full bg-[#A83D68] shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Slide-out drawers docked to the collapsed 76px rail */}
      <SearchDrawer open={activeDrawer === 'search'} onClose={() => setActiveDrawer(null)} />
      <NotificationsDrawer
        open={activeDrawer === 'notifications'}
        onClose={() => setActiveDrawer(null)}
      />
    </div>
  );
}
