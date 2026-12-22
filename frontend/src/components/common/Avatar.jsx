import { useState } from 'react';
import { getInitials } from '../../utils/formatters';

export function Avatar({
  user,
  size = 'md',
  ring = false,
  seen = false,
  closeFriend = false,
  showOnline = false,
  className = '',
}) {
  const [imgError, setImgError] = useState(false);

  const dims = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl',
    '2xl': 'w-28 h-28 md:w-32 md:h-32 text-2xl',
  };

  const ringClass = ring
    ? closeFriend
      ? 'p-[2.5px] verve-story-ring-close rounded-full'
      : seen
      ? 'p-[2px] bg-[#D8CBC1] dark:bg-[#3A333D] rounded-full'
      : 'p-[2.5px] verve-story-ring rounded-full'
    : '';

  const showImg = user?.avatar && !imgError;

  return (
    <div className={`relative inline-flex shrink-0 ${ringClass} ${className}`}>
      <div
        className={`${dims[size] || dims.md} rounded-full overflow-hidden flex items-center justify-center font-semibold text-[#FAF3EC] ${
          ring ? 'ring-2 ring-[#FAF3EC] dark:ring-[#171619]' : ''
        } bg-gradient-to-br ${user?.avatarBg || 'from-[#481C37] to-[#A83D68]'}`}
      >
        {showImg ? (
          <img
            src={user.avatar}
            alt={user.fullName || user.username || 'User'}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span>{getInitials(user?.fullName || user?.username || 'V')}</span>
        )}
      </div>
      {showOnline && user?.isOnline && (
        <span
          aria-label="Online"
          className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#FAF3EC] dark:ring-[#171619]"
        />
      )}
    </div>
  );
}
