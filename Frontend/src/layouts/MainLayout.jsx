
import { useEffect, useState } from 'react';
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import { Logo } from '../components/AuthLayout';
import ThemeToggle from '../components/ThemeToggle';
import { useItems } from '../context/ItemsContext';
import { initTheme } from '../utils/theme';

import {
  fetchMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '../api/notificationApi';

import '../darkMode.css';

initTheme();

const FONT =
  "'Public Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const desktopLink = ({ isActive }) =>
  `relative flex h-full items-center gap-1.5 text-[15px] font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 ${
    isActive
      ? 'text-[#0f4c5c] after:bg-[#0f4c5c]'
      : 'text-slate-600 after:bg-transparent hover:text-[#0f4c5c]'
  }`;

const mobileLink = ({ isActive }) =>
  `flex items-center justify-between rounded-lg px-3 py-2.5 text-[15px] font-medium transition-colors ${
    isActive
      ? 'bg-slate-100 text-[#0f4c5c]'
      : 'text-slate-700 hover:bg-slate-50'
  }`;

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f4c5c]/40';

const DASHBOARD_PATHS = {
  student: '/student/dashboard',
  staff: '/staff/dashboard',
  admin: '/admin/dashboard',
};

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

function Badge({ count }) {
  if (!count) return null;

  return (
    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#e8a23a] px-1.5 text-xs font-semibold text-[#2b1d03]">
      {count}
    </span>
  );
}

// ================= NOTIFICATION BELL =================

function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadNotifications = async () => {
    try {
      const response = await fetchMyNotifications();

      setNotifications(response.notifications || []);
      setUnreadCount(response.unreadCount || 0);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  };

  useEffect(() => {
    loadNotifications();

    const interval = setInterval(loadNotifications, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleRead = async (notification) => {
    const id = notification._id || notification.id;

    if (!id || notification.isRead) return;

    try {
      await markNotificationAsRead(id);

      setNotifications((previous) =>
        previous.map((item) =>
          (item._id || item.id) === id
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const handleReadAll = async () => {
    try {
      setLoading(true);

      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label="Notifications"
        aria-expanded={open}
        className={`relative flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 ${focusRing}`}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10 21h4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>

        {unreadCount > 0 && (
          <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-[60] w-[min(350px,calc(100vw-24px))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <h3 className="font-semibold text-slate-800">
                Notifications
              </h3>

              <p className="text-xs text-slate-500">
                {unreadCount} unread
              </p>
            </div>

            <button
              type="button"
              onClick={handleReadAll}
              disabled={unreadCount === 0 || loading}
              className="text-xs font-semibold text-[#0f4c5c] hover:underline disabled:cursor-not-allowed disabled:opacity-40"
            >
              Mark all as read
            </button>
          </div>

          <div className="max-h-[400px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-medium text-slate-600">
                  No notifications yet
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  New updates will appear here.
                </p>
              </div>
            ) : (
              notifications.map((notification) => {
                const id = notification._id || notification.id;

                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleRead(notification)}
                    className={`block w-full border-b border-slate-100 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                      !notification.isRead
                        ? 'bg-[#f0f7f8]'
                        : 'bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {!notification.isRead && (
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0f4c5c]" />
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-800">
                          {notification.title}
                        </p>

                        <p className="mt-1 text-sm leading-5 text-slate-600">
                          {notification.message}
                        </p>

                        {notification.senderName && (
                          <p className="mt-2 text-xs text-slate-500">
                            Name: {notification.senderName}
                          </p>
                        )}

                        {notification.senderPhone && (
                          <p className="mt-1 text-xs text-slate-500">
                            Phone: {notification.senderPhone}
                          </p>
                        )}

                        <p className="mt-2 text-[11px] text-slate-400">
                          {notification.createdAt
                            ? new Date(
                                notification.createdAt
                              ).toLocaleString()
                            : ''}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ================= MAIN LAYOUT =================

export default function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedIds } = useItems();

  const token = localStorage.getItem('token');
  const user = getUser();
  const accountType = user?.accountType;
  const dashboardPath = DASHBOARD_PATHS[accountType];

  const [menuOpen, setMenuOpen] = useState(false);

  const isAdmin = accountType === 'admin';

  const canReceiveNotifications =
    accountType === 'student' || accountType === 'staff';

  useEffect(() => {
    setMenuOpen(false);
    // Start each route at the top instead of leaving new page content
    // partially hidden underneath the sticky navigation bar.
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const renderUserLinks = (isMobile = false) => {
    const LinkComponent = NavLink;
    const linkClass = isMobile ? mobileLink : desktopLink;

    return (
      <>
        {dashboardPath && (
          <LinkComponent to={dashboardPath} className={linkClass}>
            Dashboard
          </LinkComponent>
        )}

        {isAdmin ? (
          <>
            <LinkComponent to="/admin/users" className={linkClass}>
              Manage Users
            </LinkComponent>

            <LinkComponent to="/admin/posts" className={linkClass}>
              Manage Posts
            </LinkComponent>

            <LinkComponent to="/admin/claims" className={linkClass}>
              Claims
            </LinkComponent>
          </>
        ) : (
          <>
            <LinkComponent to="/items" end className={linkClass}>
              Items
            </LinkComponent>

            <LinkComponent to="/my-claims" className={linkClass}>
              My Claims
            </LinkComponent>

            <LinkComponent to="/cart" className={linkClass}>
              Selected
              <Badge count={selectedIds.length} />
            </LinkComponent>

            <LinkComponent to="/reviews" className={linkClass}>
              Reviews
            </LinkComponent>
          </>
        )}

        <LinkComponent to="/profile" className={linkClass}>
          Profile
        </LinkComponent>
      </>
    );
  };

  return (
    <div
      className="min-h-screen bg-background"
      style={{ fontFamily: FONT }}
    >
      <nav
        data-app-navbar
        className="sticky top-0 z-50 border-b border-slate-200 bg-white"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

          {/* Logo */}
          <Link
            to="/"
            className={`rounded-lg ${focusRing}`}
            aria-label="Campus Lost & Found, home"
          >
            <Logo />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden h-full items-center gap-5 md:flex">
            <NavLink to="/" end className={desktopLink}>
              Home
            </NavLink>

            {token && user ? (
              <>
                {renderUserLinks()}

                {canReceiveNotifications && <NotificationBell />}

                <button
                  onClick={handleLogout}
                  className={`rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 ${focusRing}`}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={desktopLink}>
                  Log in
                </NavLink>

                <Link
                  to="/register"
                  className={`rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0c3f4d] ${focusRing}`}
                >
                  Register
                </Link>
              </>
            )}

            <ThemeToggle />
          </div>

          {/* Mobile Actions */}
          <div className="flex items-center gap-1 md:hidden">
            {token && user && canReceiveNotifications && (
              <NotificationBell />
            )}

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className={`flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 ${focusRing}`}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                {menuOpen ? (
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d="M4 7h16M4 12h16M4 17h16"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <div
            id="mobile-menu"
            className="border-t border-slate-200 px-4 py-3 md:hidden"
          >
            <NavLink to="/" end className={mobileLink}>
              Home
            </NavLink>

            {token && user ? (
              <>
                <div className="mt-2 space-y-1">
                  {renderUserLinks(true)}
                </div>

                <button
                  onClick={handleLogout}
                  className="mt-2 block w-full rounded-lg px-3 py-2.5 text-left text-[15px] font-medium text-red-700 hover:bg-red-50"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={mobileLink}>
                  Log in
                </NavLink>

                <Link
                  to="/register"
                  className="mt-2 block rounded-lg bg-[#0f4c5c] px-3 py-2.5 text-center text-[15px] font-semibold text-white hover:bg-[#0c3f4d]"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Page Content */}
      <main className="mx-auto max-w-7xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
