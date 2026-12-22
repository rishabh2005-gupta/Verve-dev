import { NavLink } from 'react-router-dom';
import { Home, Compass, PlusSquare, Clapperboard, Heart, MessageCircle } from 'lucide-react';
import { VerveLogo } from '../common/VerveLogo';
import { Avatar } from '../common/Avatar';
import { useApp } from '../../context/AppContext';

export function MobileNav() {
  const { currentUser, unreadNotificationsCount, unreadMessagesCount } = useApp();

  return (
    <>
      {/* Compact top bar on mobile */}
      <header className="md:hidden sticky top-0 z-30 h-14 px-4 flex items-center justify-between bg-[#FAF3EC]/95 dark:bg-[#171619]/95 backdrop-blur-md border-b border-[#E5D9CF] dark:border-[#2A252D]">
        <NavLink to="/feed" aria-label="VERVE Home">
          <VerveLogo size="sm" />
        </NavLink>
        <div className="flex items-center gap-1">
          <NavLink
            to="/notifications"
            aria-label="Notifications"
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-[#EDE3DA]/60 dark:hover:bg-[#28242B]"
          >
            <Heart className="w-5 h-5" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#A83D68]" />
            )}
          </NavLink>
          <NavLink
            to="/messages"
            aria-label="Messages"
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-[#EDE3DA]/60 dark:hover:bg-[#28242B]"
          >
            <MessageCircle className="w-5 h-5" />
            {unreadMessagesCount > 0 && (
              <span className="absolute top-2 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#A83D68] text-[#FAF3EC] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {unreadMessagesCount}
              </span>
            )}
          </NavLink>
        </div>
      </header>

      {/* Bottom tab bar within 15% mobile sticky cap */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 grid grid-cols-5 items-center bg-[#FAF3EC]/95 dark:bg-[#171619]/95 backdrop-blur-md border-t border-[#E5D9CF] dark:border-[#2A252D]"
      >
        <NavLink
          to="/feed"
          end
          aria-label="Home"
          className={({ isActive }) =>
            `flex items-center justify-center h-full ${
              isActive ? 'text-[#481C37] dark:text-[#D77F91]' : 'text-[#6E5664] dark:text-[#B9A7B0]'
            }`
          }
        >
          <Home className="w-6 h-6" strokeWidth={1.9} />
        </NavLink>
        <NavLink
          to="/explore"
          aria-label="Explore"
          className={({ isActive }) =>
            `flex items-center justify-center h-full ${
              isActive ? 'text-[#481C37] dark:text-[#D77F91]' : 'text-[#6E5664] dark:text-[#B9A7B0]'
            }`
          }
        >
          <Compass className="w-6 h-6" strokeWidth={1.9} />
        </NavLink>
        <NavLink
          to="/create"
          aria-label="Create"
          className={({ isActive }) =>
            `flex items-center justify-center h-full ${
              isActive ? 'text-[#481C37] dark:text-[#D77F91]' : 'text-[#6E5664] dark:text-[#B9A7B0]'
            }`
          }
        >
          <PlusSquare className="w-6 h-6" strokeWidth={1.9} />
        </NavLink>
        <NavLink
          to="/reels"
          aria-label="Reels"
          className={({ isActive }) =>
            `flex items-center justify-center h-full ${
              isActive ? 'text-[#481C37] dark:text-[#D77F91]' : 'text-[#6E5664] dark:text-[#B9A7B0]'
            }`
          }
        >
          <Clapperboard className="w-6 h-6" strokeWidth={1.9} />
        </NavLink>
        <NavLink
          to={`/profile/${currentUser.username}`}
          aria-label="Profile"
          className="flex items-center justify-center h-full"
        >
          <Avatar user={currentUser} size="xs" />
        </NavLink>
      </nav>
    </>
  );
}
