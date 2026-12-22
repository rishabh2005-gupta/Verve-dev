import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Avatar } from '../common/Avatar';
import { timeAgo } from '../../utils/formatters';
import { useApp } from '../../context/AppContext';

export function NotificationItem({ notification }) {
  const { getUserById, toggleFollow, handleFollowRequest, markNotificationRead } = useApp();
  const actor = getUserById(notification.userId);

  return (
    <div
      onClick={() => markNotificationRead(notification.id)}
      className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-colors cursor-pointer ${
        notification.read
          ? 'hover:bg-[#EDE3DA]/50 dark:hover:bg-[#221F26]'
          : 'bg-[#A83D68]/8 dark:bg-[#A83D68]/15'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <Link to={`/profile/${actor.username}`} className="shrink-0">
          <Avatar user={actor} size="md" ring={notification.type === 'story_reaction'} />
        </Link>
        <p className="text-sm leading-snug">
          <Link to={`/profile/${actor.username}`} className="font-semibold hover:underline mr-1">
            {actor.username}
          </Link>
          <span>{notification.message}</span>
          <span className="ml-1.5 text-xs text-[#8A7480]">{timeAgo(notification.createdAt)}</span>
        </p>
      </div>

      {notification.type === 'follow_request' && !notification.handled && (
        <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => {
              handleFollowRequest(notification.id, 'accepted');
              toast.success(`Accepted @${actor.username}`);
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#481C37] text-[#FAF3EC] cursor-pointer"
          >
            Confirm
          </button>
          <button
            type="button"
            onClick={() => {
              handleFollowRequest(notification.id, 'declined');
              toast.info('Request removed');
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#EDE3DA] dark:bg-[#2D2830] cursor-pointer"
          >
            Delete
          </button>
        </div>
      )}

      {notification.type === 'follow' && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFollow(actor.id);
          }}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer ${
            actor.isFollowing
              ? 'bg-[#EDE3DA] dark:bg-[#2D2830]'
              : 'bg-[#481C37] text-[#FAF3EC]'
          }`}
        >
          {actor.isFollowing ? 'Following' : 'Follow back'}
        </button>
      )}
    </div>
  );
}
