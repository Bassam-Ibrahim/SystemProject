
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminStats } from '../../api/adminApi';

function Icon({ name, size = 24, className = '' }) {
  const commonProps = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': true,
  };

  const icons = {
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </>
    ),
    posts: (
      <>
        <path d="M4 4h16v16H4z" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </>
    ),
    claims: (
      <>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
        <path d="m8 11 2 2 4-4" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </>
    ),
    alert: (
      <>
        <path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z" />
        <path d="M12 9v4M12 17h.01" />
      </>
    ),
  };

  return <svg {...commonProps}>{icons[name]}</svg>;
}

const statDefinitions = [
  {
    title: 'Total Users',
    key: 'totalUsers',
    description: 'Registered accounts',
    icon: 'users',
    color: 'border-l-sky-500',
    iconBg: 'bg-sky-50',
    iconColor: 'text-sky-700',
  },
  {
    title: 'Pending Users',
    key: 'pendingUsers',
    description: 'Waiting for approval',
    icon: 'clock',
    color: 'border-l-amber-400',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-800',
  },
  {
    title: 'Total Posts',
    key: 'totalPosts',
    description: 'Lost & Found posts',
    icon: 'posts',
    color: 'border-l-emerald-500',
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-700',
  },
  {
    title: 'Pending Posts',
    key: 'pendingPosts',
    description: 'Waiting for review',
    icon: 'posts',
    color: 'border-l-[#e8a23a]',
    iconBg: 'bg-[#fff7e8]',
    iconColor: 'text-[#a66b0b]',
  },
  {
    title: 'Pending Claims',
    key: 'pendingClaims',
    description: 'Ownership requests',
    icon: 'claims',
    color: 'border-l-red-400',
    iconBg: 'bg-red-50',
    iconColor: 'text-red-700',
  },
];

const quickActions = [
  {
    title: 'Manage Users',
    description: 'Approve, reject, block or unblock accounts.',
    path: '/admin/users',
    icon: 'users',
  },
  {
    title: 'Manage Posts',
    description: 'Review and manage Lost & Found posts.',
    path: '/admin/posts',
    icon: 'posts',
  },
  {
    title: 'Ownership Claims',
    description: 'Review submitted ownership evidence.',
    path: '/admin/claims',
    icon: 'claims',
  },
];

function StatCard({ stat }) {
  return (
    <div
      className={`rounded-xl border border-slate-200 border-l-4 ${stat.color} bg-white p-5 shadow-sm transition-shadow hover:shadow-md`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {stat.title}
          </p>

          <h3 className="mt-3 text-3xl font-bold text-slate-800">
            {stat.value}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor}`}
        >
          <Icon name={stat.icon} size={23} />
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-500">
        {stat.description}
      </p>
    </div>
  );
}

function ActivityItem({ activity }) {
  return (
    <div className="flex gap-3 border-b border-slate-100 py-4 last:border-0">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e6f1f3] text-[#0f4c5c]">
        <Icon name={activity.icon} size={20} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-800">
          {activity.title}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {activity.description}
        </p>

        <p className="mt-2 text-xs text-slate-400">
          {activity.time}
        </p>
      </div>
    </div>
  );
}

const ACTIVITY_ICONS = { user: 'user', post: 'posts', claim: 'claims' };

const timeAgo = (value) => {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;

  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    fetchAdminStats()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const stats = statDefinitions.map((definition) => ({
    ...definition,
    value: data ? String(data.stats[definition.key]) : '-',
  }));

  const activities = (data?.activities || []).map((activity) => ({
    ...activity,
    icon: ACTIVITY_ICONS[activity.type] || 'user',
    time: timeAgo(activity.createdAt),
  }));

  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <section>
        <h1 className="text-2xl font-bold text-[#0f4c5c]">
          Welcome Back, Admin!
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Here's what's happening on your Campus Lost & Found platform.
        </p>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">
            Platform Overview
          </h2>

          {error && <span className="text-xs text-red-600">{error}</span>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => (
            <StatCard key={stat.title} stat={stat} />
          ))}
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-800">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {quickActions.map((action) => (
            <Link
              key={action.path}
              to={action.path}
              className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-[#0f4c5c] hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e6f1f3] text-[#0f4c5c]">
                  <Icon name={action.icon} size={25} />
                </div>

                <span className="text-slate-400 transition-colors group-hover:text-[#0f4c5c]">
                  <Icon name="arrow" size={20} />
                </span>
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                {action.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {action.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Activity */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Recent Activity
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Latest actions on the platform
          </p>
        </div>

        <div className="mt-3">
          {activities.map((activity, index) => (
            <ActivityItem
              key={`${activity.type}-${index}`}
              activity={activity}
            />
          ))}

          {data && activities.length === 0 && (
            <p className="py-6 text-sm text-slate-500">No recent activity yet.</p>
          )}
        </div>
      </section>

      {/* Pending Tasks */}
      <section className="rounded-xl border border-[#e8a23a]/30 bg-[#fffaf0] p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-bold text-[#80520b]">
              <Icon name="alert" size={19} />
              You have pending tasks!
            </h2>

            <p className="mt-1 text-sm text-[#98712e]">
              There are accounts, posts and claims that need your attention.
            </p>
          </div>

          <Link
            to="/admin/users"
            className="inline-flex items-center justify-center rounded-lg bg-[#0f4c5c] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0c3f4d]"
          >
            Review Pending Tasks
          </Link>
        </div>
      </section>

    </div>
  );
}
