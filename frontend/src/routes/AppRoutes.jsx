import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { Sidebar } from '../components/navigation/Sidebar';
import { MobileNav } from '../components/navigation/MobileNav';
import { VerveLogo } from '../components/common/VerveLogo';
import { AuthFlowPage } from '../pages/auth/AuthFlowPage';
import { useAuth } from '../context/AuthContext';

function AppShell({ title, description, path }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-[#FAF3EC] dark:bg-[#171619] text-[#171619] dark:text-[#FAF3EC]">
      <Sidebar />
      <MobileNav />
      <main className="md:pl-[76px] xl:pl-[244px] min-h-screen flex items-center justify-center px-6 py-16 pb-24 md:pb-16 transition-[padding] duration-200">
        <div className="w-full max-w-md rounded-2xl border border-[#E5D9CF] dark:border-[#2A252D] bg-white dark:bg-[#201D22] p-8 text-center space-y-4">
          <div className="flex justify-center">
            <VerveLogo size="lg" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-[#6E5664] dark:text-[#B4ACB2] leading-relaxed">
            {description}
          </p>
          <p className="text-xs text-[#8A7480]">Route: {path}</p>
          <Link
            to="/"
            className="inline-block mt-2 px-5 py-2 rounded-full border border-[#D8CBC1] dark:border-[#3A3540] text-xs font-medium hover:bg-[#FAF3EC] dark:hover:bg-[#2B2830]"
          >
            Back to Sign In
          </Link>
        </div>
      </main>
    </div>
  );
}

const SHELL_ROUTES = [
  { path: '/feed', title: 'Home', description: 'Open Search or Notifications to see the sidebar collapse with slide-out drawers.' },
  { path: '/explore', title: 'Explore', description: 'Explore grid and discovery will be enabled in the next phase.' },
  { path: '/reels', title: 'Reels', description: 'Vertical short-video Reels player will be enabled in its phase.' },
  { path: '/messages', title: 'Messages', description: 'Direct messages and group chats will be enabled in its phase.' },
  { path: '/notifications', title: 'Notifications', description: 'Desktop Notifications open as a slide-out drawer beside the sidebar.' },
  { path: '/create', title: 'Create Content', description: 'Post, Reel, Story, and Live creation tools will open here.' },
  { path: '/saved', title: 'Saved Collections', description: 'Saved posts and private collections will open here.' },
  { path: '/settings', title: 'Settings', description: 'Account, Privacy, Security, and Appearance settings will open here.' },
  { path: '/profile/:username', title: 'Profile', description: 'User profile header, highlights, and posts grid will open here.' },
];

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AuthFlowPage initialStep="accounts" />} />
      <Route path="/login" element={<AuthFlowPage initialStep="login" />} />
      <Route path="/signup" element={<AuthFlowPage initialStep="signup-contact" />} />
      <Route path="/login/otp" element={<AuthFlowPage initialStep="signup-contact" />} />
      <Route path="/forgot-password" element={<AuthFlowPage initialStep="forgot" />} />

      {SHELL_ROUTES.map((route) => (
        <Route key={route.path} path={route.path} element={<AppShell {...route} />} />
      ))}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
