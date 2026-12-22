import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, BadgeCheck } from 'lucide-react';
import { Avatar } from '../common/Avatar';
import { useApp } from '../../context/AppContext';
import { formatCount } from '../../utils/formatters';

// Instagram-style slide-out Search drawer attached directly to the collapsed 76px sidebar.
export function SearchDrawer({ open, onClose }) {
  const {
    users,
    recentSearches,
    addSearchTerm,
    removeSearchTerm,
    clearSearchHistory,
    toggleFollow,
  } = useApp();

  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matches = q
    ? users.filter(
        (u) =>
          u.username.toLowerCase().includes(q) ||
          u.fullName.toLowerCase().includes(q)
      )
    : [];

  return (
    <div
      className="fixed top-0 left-[76px] bottom-0 z-40 w-[360px] max-w-[calc(100vw-76px)] bg-[#FAF3EC] dark:bg-[#171619] border-r border-[#E5D9CF] dark:border-[#2A252D] rounded-r-2xl shadow-2xl flex flex-col animate-verve-in"
      role="dialog"
      aria-label="Search drawer"
    >
      <div className="px-5 pt-6 pb-5 border-b border-[#E5D9CF] dark:border-[#2A252D] space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">Search</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-full text-[#6E5664] dark:text-[#A69AA2] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#8A7480] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="w-full h-10 pl-10 pr-9 rounded-xl text-sm bg-[#EDE3DA]/80 dark:bg-[#262429] text-[#171619] dark:text-[#FAF3EC] placeholder:text-[#8A7480] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#B9A7B0] dark:bg-[#524C57] text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {!q ? (
          <div>
            <div className="flex items-center justify-between px-2 mb-3">
              <span className="text-sm font-semibold">Recent</span>
              {recentSearches.length > 0 && (
                <button
                  type="button"
                  onClick={clearSearchHistory}
                  className="text-xs font-semibold text-[#A83D68] dark:text-[#E59AAA] hover:underline cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>

            {recentSearches.length === 0 ? (
              <p className="text-xs text-center text-[#8A7480] py-12">
                No recent searches.
              </p>
            ) : (
              <div className="space-y-1">
                {recentSearches.map((term) => {
                  const matchedUser = users.find(
                    (u) => u.username.toLowerCase() === term.toLowerCase()
                  );
                  return (
                    <div
                      key={term}
                      className="flex items-center justify-between gap-2 px-2 py-2 rounded-xl hover:bg-[#EDE3DA]/60 dark:hover:bg-[#221F26]"
                    >
                      <button
                        type="button"
                        onClick={() => setQuery(term)}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        {matchedUser ? (
                          <Avatar user={matchedUser} size="md" />
                        ) : (
                          <div className="w-10 h-10 rounded-full border border-[#D8CBC1] dark:border-[#3A333D] flex items-center justify-center text-[#6E5664] dark:text-[#B9A7B0] shrink-0">
                            <Search className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">{term}</div>
                          <div className="text-xs text-[#6E5664] dark:text-[#9E97A1] truncate">
                            {matchedUser ? matchedUser.fullName : 'Recent search'}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSearchTerm(term)}
                        aria-label={`Remove ${term}`}
                        className="p-1.5 text-[#8A7480] hover:text-[#171619] dark:hover:text-[#FAF3EC] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : matches.length === 0 ? (
          <p className="text-sm text-center text-[#8A7480] py-12">
            No results found for "{query}".
          </p>
        ) : (
          <div className="space-y-1">
            {matches.map((person) => (
              <div
                key={person.id}
                className="flex items-center justify-between gap-2 px-2 py-2 rounded-xl hover:bg-[#EDE3DA]/60 dark:hover:bg-[#221F26]"
              >
                <Link
                  to={`/profile/${person.username}`}
                  onClick={() => {
                    addSearchTerm(person.username);
                    onClose();
                  }}
                  className="flex items-center gap-3 min-w-0 flex-1"
                >
                  <Avatar user={person} size="md" ring />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold flex items-center gap-1 truncate">
                      <span>{person.username}</span>
                      {person.isVerified && (
                        <BadgeCheck className="w-3.5 h-3.5 text-[#A83D68] shrink-0" />
                      )}
                    </div>
                    <div className="text-xs text-[#6E5664] dark:text-[#9E97A1] truncate">
                      {person.fullName} · {formatCount(person.followersCount)} followers
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleFollow(person.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer ${
                    person.isFollowing
                      ? 'bg-[#EDE3DA] dark:bg-[#2D2830]'
                      : 'bg-[#A83D68] text-[#FAF3EC]'
                  }`}
                >
                  {person.isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
