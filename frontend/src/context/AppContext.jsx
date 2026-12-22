import { createContext, useContext, useState } from 'react';
import {
  INITIAL_COLLECTIONS,
  INITIAL_CONVERSATIONS,
  INITIAL_DRAFT_POSTS,
  INITIAL_HIGHLIGHTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSTS,
  INITIAL_REELS,
  INITIAL_SCHEDULED_POSTS,
  INITIAL_STORIES,
  INITIAL_USERS,
} from '../services/mockData';
import { readStorage, writeStorage } from '../utils/storage';
import { useAuth } from './AuthContext';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { activeUserId } = useAuth();

  const [users, setUsers] = useState(() => readStorage('verve_users', INITIAL_USERS));
  const [posts, setPosts] = useState(() => readStorage('verve_posts', INITIAL_POSTS));
  const [stories, setStories] = useState(() => readStorage('verve_stories', INITIAL_STORIES));
  const [highlights, setHighlights] = useState(() =>
    readStorage('verve_highlights', INITIAL_HIGHLIGHTS)
  );
  const [reels, setReels] = useState(() => readStorage('verve_reels', INITIAL_REELS));
  const [collections, setCollections] = useState(() =>
    readStorage('verve_collections', INITIAL_COLLECTIONS)
  );
  const [conversations, setConversations] = useState(() =>
    readStorage('verve_conversations', INITIAL_CONVERSATIONS)
  );
  const [notifications, setNotifications] = useState(() =>
    readStorage('verve_notifications', INITIAL_NOTIFICATIONS)
  );
  const [recentSearches, setRecentSearches] = useState(() =>
    readStorage('verve_searches', ['elena.moreau', '#architecture', 'Kyoto', 'ceramics'])
  );
  const [drafts, setDrafts] = useState(() => readStorage('verve_drafts', INITIAL_DRAFT_POSTS));
  const [scheduledPosts, setScheduledPosts] = useState(() =>
    readStorage('verve_scheduled', INITIAL_SCHEDULED_POSTS)
  );
  const [archivedPosts, setArchivedPosts] = useState(() =>
    readStorage('verve_archived', [])
  );
  const [deletedPosts, setDeletedPosts] = useState(() =>
    readStorage('verve_deleted', [])
  );
  const [hiddenPostIds, setHiddenPostIds] = useState([]);
  const [blockedUserIds, setBlockedUserIds] = useState([]);
  const [restrictedUserIds, setRestrictedUserIds] = useState([]);
  const [messagesDockOpen, setMessagesDockOpen] = useState(false);

  const persist = (key, setter, next) => {
    setter(next);
    writeStorage(key, next);
  };

  const getUserById = (id) => users.find((u) => u.id === id) || users[0];
  const getUserByUsername = (username) =>
    users.find((u) => u.username.toLowerCase() === String(username).toLowerCase());

  const currentUser = getUserById(activeUserId);

  // Follow / Unfollow
  const toggleFollow = (targetId) => {
    const next = users.map((u) => {
      if (u.id !== targetId) return u;
      const nowFollowing = !u.isFollowing;
      return {
        ...u,
        isFollowing: nowFollowing,
        followersCount: u.followersCount + (nowFollowing ? 1 : -1),
      };
    });
    persist('verve_users', setUsers, next);
  };

  const toggleCloseFriend = (targetId) => {
    const next = users.map((u) =>
      u.id === targetId ? { ...u, isCloseFriend: !u.isCloseFriend } : u
    );
    persist('verve_users', setUsers, next);
  };

  const updateCurrentUserProfile = (patch) => {
    const next = users.map((u) => (u.id === currentUser.id ? { ...u, ...patch } : u));
    persist('verve_users', setUsers, next);
  };

  const toggleBlockUser = (targetId) => {
    setBlockedUserIds((prev) =>
      prev.includes(targetId) ? prev.filter((id) => id !== targetId) : [...prev, targetId]
    );
  };

  const toggleRestrictUser = (targetId) => {
    setRestrictedUserIds((prev) =>
      prev.includes(targetId) ? prev.filter((id) => id !== targetId) : [...prev, targetId]
    );
  };

  // Posts CRUD & interactions
  const toggleLikePost = (postId) => {
    const next = posts.map((post) => {
      if (post.id !== postId) return post;
      const liked = !post.liked;
      return { ...post, liked, likesCount: post.likesCount + (liked ? 1 : -1) };
    });
    persist('verve_posts', setPosts, next);
  };

  const toggleSavePost = (postId, collectionId = 'col-all') => {
    const target = posts.find((p) => p.id === postId);
    const nextSaved = target ? !target.saved : true;
    const nextPosts = posts.map((p) =>
      p.id === postId ? { ...p, saved: nextSaved } : p
    );
    persist('verve_posts', setPosts, nextPosts);

    const nextCols = collections.map((col) => {
      if (col.id !== collectionId && col.id !== 'col-all') return col;
      const has = col.postIds.includes(postId);
      if (nextSaved && !has) {
        return { ...col, postIds: [postId, ...col.postIds] };
      }
      if (!nextSaved && has) {
        return { ...col, postIds: col.postIds.filter((id) => id !== postId) };
      }
      return col;
    });
    persist('verve_collections', setCollections, nextCols);
  };

  const toggleRepost = (postId) => {
    const next = posts.map((p) =>
      p.id === postId ? { ...p, reposted: !p.reposted } : p
    );
    persist('verve_posts', setPosts, next);
  };

  const addComment = (postId, text, replyToCommentId = null) => {
    const clean = text.trim();
    if (!clean) return;
    const next = posts.map((post) => {
      if (post.id !== postId) return post;
      if (replyToCommentId) {
        return {
          ...post,
          comments: post.comments.map((c) =>
            c.id === replyToCommentId
              ? {
                  ...c,
                  replies: [
                    ...c.replies,
                    {
                      id: `r-${Date.now()}`,
                      userId: currentUser.id,
                      text: clean,
                      createdAt: new Date().toISOString(),
                    },
                  ],
                }
              : c
          ),
        };
      }
      return {
        ...post,
        comments: [
          ...post.comments,
          {
            id: `c-${Date.now()}`,
            userId: currentUser.id,
            text: clean,
            likes: 0,
            liked: false,
            createdAt: new Date().toISOString(),
            replies: [],
          },
        ],
      };
    });
    persist('verve_posts', setPosts, next);
  };

  const toggleLikeComment = (postId, commentId) => {
    const next = posts.map((post) => {
      if (post.id !== postId) return post;
      return {
        ...post,
        comments: post.comments.map((c) =>
          c.id === commentId
            ? { ...c, liked: !c.liked, likes: c.likes + (c.liked ? -1 : 1) }
            : c
        ),
      };
    });
    persist('verve_posts', setPosts, next);
  };

  const createPost = (newPost) => {
    const post = {
      id: `p-${Date.now()}`,
      userId: currentUser.id,
      type: newPost.media.length > 1 ? 'carousel' : newPost.type || 'image',
      media: newPost.media,
      aspectRatio: newPost.aspectRatio || 'square',
      filter: newPost.filter || 'normal',
      caption: newPost.caption || '',
      location: newPost.location || '',
      altText: newPost.altText || '',
      hashtags: newPost.caption?.match(/#[a-zA-Z0-9_]+/g) || [],
      taggedUsers: newPost.taggedUsers || [],
      likesCount: 0,
      liked: false,
      saved: false,
      reposted: false,
      commentsDisabled: Boolean(newPost.commentsDisabled),
      audience: newPost.audience || 'Everyone',
      createdAt: new Date().toISOString(),
      isSuggested: false,
      comments: [],
    };
    persist('verve_posts', setPosts, [post, ...posts]);
    return post;
  };

  const editPostCaption = (postId, caption) => {
    const next = posts.map((p) => (p.id === postId ? { ...p, caption } : p));
    persist('verve_posts', setPosts, next);
  };

  const hidePost = (postId) => {
    setHiddenPostIds((prev) => [...prev, postId]);
  };

  const archivePost = (postId) => {
    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    persist('verve_posts', setPosts, posts.filter((p) => p.id !== postId));
    persist('verve_archived', setArchivedPosts, [target, ...archivedPosts]);
  };

  const restoreArchivedPost = (postId) => {
    const target = archivedPosts.find((p) => p.id === postId);
    if (!target) return;
    persist('verve_archived', setArchivedPosts, archivedPosts.filter((p) => p.id !== postId));
    persist('verve_posts', setPosts, [target, ...posts]);
  };

  const deletePost = (postId) => {
    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    persist('verve_posts', setPosts, posts.filter((p) => p.id !== postId));
    persist('verve_deleted', setDeletedPosts, [
      { ...target, deletedAt: new Date().toISOString() },
      ...deletedPosts,
    ]);
  };

  const restoreDeletedPost = (postId) => {
    const target = deletedPosts.find((p) => p.id === postId);
    if (!target) return;
    persist('verve_deleted', setDeletedPosts, deletedPosts.filter((p) => p.id !== postId));
    persist('verve_posts', setPosts, [target, ...posts]);
  };

  // Drafts & Scheduled
  const saveDraft = (draft) => {
    const entry = {
      id: `draft-${Date.now()}`,
      ...draft,
      updatedAt: new Date().toISOString(),
    };
    persist('verve_drafts', setDrafts, [entry, ...drafts]);
  };

  const removeDraft = (id) => {
    persist('verve_drafts', setDrafts, drafts.filter((d) => d.id !== id));
  };

  const schedulePost = (item) => {
    const entry = {
      id: `sched-${Date.now()}`,
      ...item,
    };
    persist('verve_scheduled', setScheduledPosts, [entry, ...scheduledPosts]);
  };

  // Stories & Highlights
  const markStorySeen = (storyGroupId) => {
    const next = stories.map((g) => (g.id === storyGroupId ? { ...g, seen: true } : g));
    persist('verve_stories', setStories, next);
  };

  const addStoryItem = (item) => {
    const existing = stories.find((g) => g.userId === currentUser.id);
    const newItem = {
      id: `si-${Date.now()}`,
      createdAt: new Date().toISOString(),
      viewers: [],
      reactions: 0,
      ...item,
    };
    const next = existing
      ? stories.map((g) =>
          g.userId === currentUser.id
            ? { ...g, seen: false, items: [...g.items, newItem] }
            : g
        )
      : [
          { id: `s-${Date.now()}`, userId: currentUser.id, seen: false, items: [newItem] },
          ...stories,
        ];
    persist('verve_stories', setStories, next);
  };

  const deleteStoryItem = (groupId, itemId) => {
    const next = stories
      .map((g) =>
        g.id === groupId ? { ...g, items: g.items.filter((i) => i.id !== itemId) } : g
      )
      .filter((g) => g.items.length > 0);
    persist('verve_stories', setStories, next);
  };

  const reactToStory = (groupId, itemId) => {
    const next = stories.map((g) =>
      g.id === groupId
        ? {
            ...g,
            items: g.items.map((i) =>
              i.id === itemId ? { ...i, reactions: (i.reactions || 0) + 1 } : i
            ),
          }
        : g
    );
    persist('verve_stories', setStories, next);
  };

  const updateHighlight = (id, patch) => {
    const next = highlights.map((h) => (h.id === id ? { ...h, ...patch } : h));
    persist('verve_highlights', setHighlights, next);
  };

  const createHighlight = ({ title, cover }) => {
    const next = [{ id: `h-${Date.now()}`, title, cover, storyIds: [] }, ...highlights];
    persist('verve_highlights', setHighlights, next);
  };

  // Reels
  const toggleLikeReel = (reelId) => {
    const next = reels.map((r) =>
      r.id === reelId
        ? { ...r, liked: !r.liked, likesCount: r.likesCount + (r.liked ? -1 : 1) }
        : r
    );
    persist('verve_reels', setReels, next);
  };

  const toggleSaveReel = (reelId) => {
    const next = reels.map((r) => (r.id === reelId ? { ...r, saved: !r.saved } : r));
    persist('verve_reels', setReels, next);
  };

  const addReelComment = (reelId, text) => {
    const clean = text.trim();
    if (!clean) return;
    const next = reels.map((r) =>
      r.id === reelId
        ? {
            ...r,
            commentsCount: r.commentsCount + 1,
            comments: [
              ...(r.comments || []),
              {
                id: `rc-${Date.now()}`,
                userId: currentUser.id,
                text: clean,
                createdAt: new Date().toISOString(),
              },
            ],
          }
        : r
    );
    persist('verve_reels', setReels, next);
  };

  const createReel = (data) => {
    const next = [
      {
        id: `reel-${Date.now()}`,
        userId: currentUser.id,
        cover: data.cover,
        caption: data.caption || '',
        audio: data.audio || `Original Audio · ${currentUser.username}`,
        duration: data.duration || '0:20',
        location: data.location || '',
        likesCount: 0,
        commentsCount: 0,
        liked: false,
        saved: false,
        trending: false,
        comments: [],
      },
      ...reels,
    ];
    persist('verve_reels', setReels, next);
  };

  // Collections
  const createCollection = (name, isPrivate = true) => {
    const clean = name.trim();
    if (!clean) return;
    const next = [...collections, { id: `col-${Date.now()}`, name: clean, isPrivate, postIds: [] }];
    persist('verve_collections', setCollections, next);
  };

  const renameCollection = (id, name) => {
    const next = collections.map((c) => (c.id === id ? { ...c, name } : c));
    persist('verve_collections', setCollections, next);
  };

  const deleteCollection = (id) => {
    if (id === 'col-all') return;
    persist('verve_collections', setCollections, collections.filter((c) => c.id !== id));
  };

  const togglePostInCollection = (colId, postId) => {
    const next = collections.map((c) => {
      if (c.id !== colId) return c;
      const exists = c.postIds.includes(postId);
      return {
        ...c,
        postIds: exists ? c.postIds.filter((id) => id !== postId) : [postId, ...c.postIds],
      };
    });
    persist('verve_collections', setCollections, next);
  };

  // Direct Messages
  const sendMessage = (conversationId, messageData) => {
    const newMsg = {
      id: `m-${Date.now()}`,
      senderId: currentUser.id,
      type: messageData.type || 'text',
      text: messageData.text || '',
      media: messageData.media || null,
      duration: messageData.duration || null,
      replyTo: messageData.replyTo || null,
      createdAt: new Date().toISOString(),
      reactions: [],
      read: true,
    };
    const next = conversations.map((conv) =>
      conv.id === conversationId
        ? { ...conv, isRequest: false, unreadCount: 0, messages: [...conv.messages, newMsg] }
        : conv
    );
    persist('verve_conversations', setConversations, next);
  };

  const toggleMessageReaction = (conversationId, messageId, emoji) => {
    const next = conversations.map((conv) =>
      conv.id === conversationId
        ? {
            ...conv,
            messages: conv.messages.map((m) => {
              if (m.id !== messageId) return m;
              const exists = m.reactions.includes(emoji);
              return {
                ...m,
                reactions: exists
                  ? m.reactions.filter((r) => r !== emoji)
                  : [...m.reactions, emoji],
              };
            }),
          }
        : conv
    );
    persist('verve_conversations', setConversations, next);
  };

  const deleteMessage = (conversationId, messageId) => {
    const next = conversations.map((conv) =>
      conv.id === conversationId
        ? { ...conv, messages: conv.messages.filter((m) => m.id !== messageId) }
        : conv
    );
    persist('verve_conversations', setConversations, next);
  };

  const markConversationRead = (conversationId) => {
    const next = conversations.map((conv) =>
      conv.id === conversationId
        ? {
            ...conv,
            unreadCount: 0,
            messages: conv.messages.map((m) => ({ ...m, read: true })),
          }
        : conv
    );
    persist('verve_conversations', setConversations, next);
  };

  const togglePinConversation = (conversationId) => {
    const next = conversations.map((conv) =>
      conv.id === conversationId ? { ...conv, pinned: !conv.pinned } : conv
    );
    persist('verve_conversations', setConversations, next);
  };

  const toggleMuteConversation = (conversationId) => {
    const next = conversations.map((conv) =>
      conv.id === conversationId ? { ...conv, muted: !conv.muted } : conv
    );
    persist('verve_conversations', setConversations, next);
  };

  const acceptMessageRequest = (conversationId) => {
    const next = conversations.map((conv) =>
      conv.id === conversationId ? { ...conv, isRequest: false } : conv
    );
    persist('verve_conversations', setConversations, next);
  };

  const createConversation = ({ participantIds, groupName = '' }) => {
    const existingDirect =
      participantIds.length === 1
        ? conversations.find(
            (c) => !c.isGroup && c.participantIds[0] === participantIds[0]
          )
        : null;
    if (existingDirect) return existingDirect;

    const conv = {
      id: `conv-${Date.now()}`,
      isGroup: participantIds.length > 1 || Boolean(groupName),
      groupName: groupName || '',
      participantIds,
      pinned: false,
      muted: false,
      isRequest: false,
      unreadCount: 0,
      messages: [],
    };
    persist('verve_conversations', setConversations, [conv, ...conversations]);
    return conv;
  };

  // Notifications
  const markNotificationRead = (id) => {
    const next = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    persist('verve_notifications', setNotifications, next);
  };

  const markAllNotificationsRead = () => {
    const next = notifications.map((n) => ({ ...n, read: true }));
    persist('verve_notifications', setNotifications, next);
  };

  const handleFollowRequest = (notifId, decision) => {
    const next = notifications.map((n) =>
      n.id === notifId ? { ...n, read: true, handled: decision } : n
    );
    persist('verve_notifications', setNotifications, next);
  };

  // Search history
  const addSearchTerm = (term) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recentSearches.filter((t) => t !== clean)].slice(0, 8);
    persist('verve_searches', setRecentSearches, next);
  };

  const removeSearchTerm = (term) => {
    persist('verve_searches', setRecentSearches, recentSearches.filter((t) => t !== term));
  };

  const clearSearchHistory = () => {
    persist('verve_searches', setRecentSearches, []);
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;
  const unreadMessagesCount = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);

  return (
    <AppContext.Provider
      value={{
        users,
        currentUser,
        getUserById,
        getUserByUsername,
        posts: posts.filter((p) => !hiddenPostIds.includes(p.id) && !blockedUserIds.includes(p.userId)),
        allPosts: posts,
        stories,
        highlights,
        reels,
        collections,
        conversations,
        notifications,
        recentSearches,
        drafts,
        scheduledPosts,
        archivedPosts,
        deletedPosts,
        blockedUserIds,
        restrictedUserIds,
        unreadNotificationsCount,
        unreadMessagesCount,
        messagesDockOpen,
        setMessagesDockOpen,
        toggleFollow,
        toggleCloseFriend,
        updateCurrentUserProfile,
        toggleBlockUser,
        toggleRestrictUser,
        toggleLikePost,
        toggleSavePost,
        toggleRepost,
        addComment,
        toggleLikeComment,
        createPost,
        editPostCaption,
        hidePost,
        archivePost,
        restoreArchivedPost,
        deletePost,
        restoreDeletedPost,
        saveDraft,
        removeDraft,
        schedulePost,
        markStorySeen,
        addStoryItem,
        deleteStoryItem,
        reactToStory,
        updateHighlight,
        createHighlight,
        toggleLikeReel,
        toggleSaveReel,
        addReelComment,
        createReel,
        createCollection,
        renameCollection,
        deleteCollection,
        togglePostInCollection,
        sendMessage,
        toggleMessageReaction,
        deleteMessage,
        markConversationRead,
        togglePinConversation,
        toggleMuteConversation,
        acceptMessageRequest,
        createConversation,
        markNotificationRead,
        markAllNotificationsRead,
        handleFollowRequest,
        addSearchTerm,
        removeSearchTerm,
        clearSearchHistory,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
