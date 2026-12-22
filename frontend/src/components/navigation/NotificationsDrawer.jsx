import { X, CheckCheck } from 'lucide-react';
import { toast } from 'sonner';
import { NotificationItem } from '../notifications/NotificationItem';
import { useApp } from '../../context/AppContext';

// Instagram-style slide-out Notifications drawer attached directly to the collapsed 76px sidebar.
export function NotificationsDrawer({ open, onClose }) {
  const { notifications, markAllNotificationsRead } = useApp();

  if (!open) return null;

  const isRecent = (iso) => {
    const hours = (Date.now() - new Date(iso).getTime()) / 3600000;
    return hours < 24;
  };

  const today = notifications.filter((n) => isRecent(n.createdAt));
  const earlier = notifications.filter((n) => !isRecent(n.createdAt));

  return (
    <div
      className="fixed top-0 left-[76px] bottom-0 z-40 w-[380px] max-w-[calc(100vw-76px)] bg-[#FAF3EC] dark:bg-[#171619] border-r border-[#E5D9CF] dark:border-[#2A252D] rounded-r-2xl shadow-2xl flex flex-col animate-verve-in"
      role="dialog"
      aria-label="Notifications drawer"
    >
      <div className="px-5 pt-6 pb-4 border-b border-[#E5D9CF] dark:border-[#2A252D] flex items-center justify-between">
        <h2 className="text-xl font-semibold tracking-tight">Notifications</h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              markAllNotificationsRead();
              toast.success('All notifications marked read');
            }}
            title="Mark all as read"
            className="p-1.5 rounded-full text-[#A83D68] dark:text-[#E59AAA] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="p-1.5 rounded-full text-[#6E5664] dark:text-[#A69AA2] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {today.length > 0 && (
          <section className="space-y-1.5">
            <h3 className="px-2 text-sm font-semibold">Today</h3>
            {today.map((n) => (
              <NotificationItem key={n.id} notification={n} />
            ))}
          </section>
        )}

        {earlier.length > 0 && (
          <section className="space-y-1.5 pt-2 border-t border-[#E5D9CF] dark:border-[#2A252D]">
            <h3 className="px-2 pt-2 text-sm font-semibold">Earlier</h3>
            {earlier.map((n) => (
              <NotificationItem key={n.id} notification={n} />
            ))}
          </section>
        )}

        {notifications.length === 0 && (
          <p className="text-sm text-center text-[#8A7480] py-12">
            No notifications yet.
          </p>
        )}
      </div>
    </div>
  );
}
