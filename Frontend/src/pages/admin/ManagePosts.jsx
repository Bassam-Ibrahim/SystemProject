
import { useMemo, useState } from 'react';

function Icon({ name, size = 20, className = '' }) {
  const icons = {
    search: (
      <>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m18 6-12 12M6 6l12 12" />,
    trash: (
      <>
        <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" />
        <path d="M10 11v5M14 11v5" />
      </>
    ),
    box: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="M3 8v9l9 5 9-5V8M12 13v9" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </>
    ),
    alert: (
      <>
        <path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z" />
        <path d="M12 9v4M12 17h.01" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
      </>
    ),
    location: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

const initialPosts = [
  {
    id: 1,
    title: 'Black Wireless Headphones',
    category: 'Electronics',
    type: 'lost',
    status: 'pending',
    owner: 'Ahmed Mohamed',
    email: 'ahmed.mohamed@std.cu.edu.eg',
    location: 'Faculty of Science',
    description:
      'I lost my black wireless headphones near the main lecture hall. They have a small scratch on the left side.',
    date: '2026-11-29',
    image: null,
  },
  {
    id: 2,
    title: 'Blue Student Backpack',
    category: 'Bags',
    type: 'found',
    status: 'approved',
    owner: 'Sara Ahmed',
    email: 'sara.ahmed@std.cu.edu.eg',
    location: 'University Library',
    description:
      'Found a blue backpack near the library entrance. It contains some notebooks.',
    date: '2026-11-27',
    image: null,
  },
  {
    id: 3,
    title: 'Student ID Card',
    category: 'Documents & IDs',
    type: 'found',
    status: 'pending',
    owner: 'Omar Hassan',
    email: 'omar.hassan@cu.edu.eg',
    location: 'Faculty of Engineering',
    description:
      'Found a student ID card close to the cafeteria.',
    date: '2026-11-30',
    image: null,
  },
  {
    id: 4,
    title: 'Silver Wrist Watch',
    category: 'Accessories',
    type: 'lost',
    status: 'rejected',
    owner: 'Mariam Ali',
    email: 'mariam.ali@std.cu.edu.eg',
    location: 'Central Garden',
    description:
      'A silver wrist watch was lost around the central garden.',
    date: '2026-11-24',
    image: null,
  },
  {
    id: 5,
    title: 'Calculus Notebook',
    category: 'Books & Stationery',
    type: 'found',
    status: 'approved',
    owner: 'Youssef Ibrahim',
    email: 'youssef.ibrahim@cu.edu.eg',
    location: 'Faculty of Science',
    description:
      'Found a calculus notebook with handwritten notes inside.',
    date: '2026-11-22',
    image: null,
  },
  {
    id: 6,
    title: 'Car Keys',
    category: 'Keys',
    type: 'lost',
    status: 'pending',
    owner: 'Nour Mahmoud',
    email: 'nour.mahmoud@std.cu.edu.eg',
    location: 'Main Gate',
    description:
      'Lost a set of car keys near the university main gate.',
    date: '2026-11-30',
    image: null,
  },
];

const postStatusStyles = {
  pending: 'bg-amber-50 text-amber-800',
  approved: 'bg-emerald-50 text-emerald-800',
  rejected: 'bg-red-50 text-red-700',
};

const postStatusLabels = {
  pending: 'Pending Review',
  approved: 'Approved',
  rejected: 'Rejected',
};

function StatCard({ title, value, icon, color, iconBg }) {
  return (
    <div className={`rounded-xl border border-slate-200 border-l-4 ${color} bg-white p-5 shadow-sm`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold text-slate-800">
            {value}
          </h3>
        </div>

        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg}`}>
          <Icon name={icon} size={22} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${postStatusStyles[status]}`}>
      {postStatusLabels[status]}
    </span>
  );
}

function PostDetailsModal({ post, onClose }) {
  if (!post) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#0f4c5c]">
              Post Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review submitted item information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            aria-label="Close"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="mt-5 flex h-44 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          {post.image ? (
            <img
              src={post.image}
              alt={post.title}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <Icon name="box" size={42} />
              <span className="text-sm">No image available</span>
            </div>
          )}
        </div>

        <div className="mt-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={post.status} />

            <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
              post.type === 'lost'
                ? 'bg-red-50 text-red-700'
                : 'bg-sky-50 text-sky-700'
            }`}>
              {post.type}
            </span>
          </div>

          <h3 className="mt-3 text-xl font-bold text-slate-800">
            {post.title}
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            {post.description}
          </p>
        </div>

        <div className="mt-5 space-y-4 rounded-xl bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <Icon name="user" className="text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">Posted By</p>
              <p className="text-sm font-semibold text-slate-700">
                {post.owner}
              </p>
              <p className="text-xs text-slate-500">{post.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Icon name="box" className="text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">Category</p>
              <p className="text-sm font-semibold text-slate-700">
                {post.category}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Icon name="location" className="text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">Location</p>
              <p className="text-sm font-semibold text-slate-700">
                {post.location}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Icon name="calendar" className="text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">Submission Date</p>
              <p className="text-sm font-semibold text-slate-700">
                {new Date(post.date).toLocaleDateString('en-GB')}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#0f4c5c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0c3f4d]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({ action, post, onConfirm, onCancel }) {
  if (!action || !post) return null;

  const content = {
    approve: {
      title: 'Approve Post',
      message: `Are you sure you want to approve "${post.title}"? It will become visible as an approved post.`,
      button: 'Approve Post',
      color: 'bg-emerald-600 hover:bg-emerald-700',
    },
    reject: {
      title: 'Reject Post',
      message: `Are you sure you want to reject "${post.title}"?`,
      button: 'Reject Post',
      color: 'bg-red-600 hover:bg-red-700',
    },
    delete: {
      title: 'Delete Post',
      message: `Are you sure you want to permanently delete "${post.title}"? This action cannot be undone.`,
      button: 'Delete Post',
      color: 'bg-red-600 hover:bg-red-700',
    },
  }[action];

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e6f1f3] text-[#0f4c5c]">
          <Icon name={action === 'delete' ? 'trash' : action === 'approve' ? 'check' : 'alert'} />
        </div>

        <h2 className="mt-5 text-xl font-bold text-slate-800">
          {content.title}
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {content.message}
        </p>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2.5 text-sm font-semibold text-white ${content.color}`}
          >
            {content.button}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ManagePosts() {
  const [posts, setPosts] = useState(initialPosts);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedPost, setSelectedPost] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [toast, setToast] = useState('');

  const stats = useMemo(() => ({
    total: posts.length,
    pending: posts.filter((post) => post.status === 'pending').length,
    approved: posts.filter((post) => post.status === 'approved').length,
    rejected: posts.filter((post) => post.status === 'rejected').length,
  }), [posts]);

  const filteredPosts = useMemo(() => {
    const term = search.trim().toLowerCase();

    return posts.filter((post) => {
      const matchesSearch =
        post.title.toLowerCase().includes(term) ||
        post.owner.toLowerCase().includes(term) ||
        post.location.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === 'all' || post.status === statusFilter;

      const matchesType =
        typeFilter === 'all' || post.type === typeFilter;

      const matchesCategory =
        categoryFilter === 'all' || post.category === categoryFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesType &&
        matchesCategory
      );
    });
  }, [posts, search, statusFilter, typeFilter, categoryFilter]);

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 3000);
  };

  const openAction = (post, action) => {
    setSelectedPost(post);
    setModalAction(action);
  };

  const handleConfirmAction = () => {
    if (!selectedPost || !modalAction) return;

    if (modalAction === 'delete') {
      setPosts((current) =>
        current.filter((post) => post.id !== selectedPost.id)
      );
      showToast('Post deleted successfully.');
    } else {
      const newStatus =
        modalAction === 'approve' ? 'approved' : 'rejected';

      setPosts((current) =>
        current.map((post) =>
          post.id === selectedPost.id
            ? { ...post, status: newStatus }
            : post
        )
      );

      showToast(
        modalAction === 'approve'
          ? 'Post approved successfully.'
          : 'Post rejected successfully.'
      );
    }

    setModalAction(null);
    setSelectedPost(null);
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setTypeFilter('all');
    setCategoryFilter('all');
  };

  return (
    <div className="space-y-7">

      {/* Heading */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0f4c5c]">
            Manage Posts
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Review, approve, reject and manage Lost & Found posts.
          </p>
        </div>

        <span className="w-fit rounded-lg bg-[#e6f1f3] px-3 py-2 text-xs font-semibold text-[#0f4c5c]">
          Demo Data
        </span>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Posts"
          value={stats.total}
          icon="box"
          color="border-l-sky-500"
          iconBg="bg-sky-50 text-sky-700"
        />

        <StatCard
          title="Pending Review"
          value={stats.pending}
          icon="clock"
          color="border-l-amber-400"
          iconBg="bg-amber-50 text-amber-800"
        />

        <StatCard
          title="Approved"
          value={stats.approved}
          icon="check"
          color="border-l-emerald-500"
          iconBg="bg-emerald-50 text-emerald-700"
        />

        <StatCard
          title="Rejected"
          value={stats.rejected}
          icon="alert"
          color="border-l-red-400"
          iconBg="bg-red-50 text-red-700"
        />
      </section>

      {/* Posts Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        {/* Filters */}
        <div className="border-b border-slate-200 p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                All Posts
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Search and manage submitted items.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <div className="relative">
                <Icon
                  name="search"
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search posts..."
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none focus:border-[#0f4c5c] focus:ring-2 focus:ring-[#0f4c5c]/10 sm:w-56"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
                className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#0f4c5c]"
              >
                <option value="all">All Types</option>
                <option value="lost">Lost</option>
                <option value="found">Found</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#0f4c5c]"
              >
                <option value="all">All Categories</option>
                <option value="Electronics">Electronics</option>
                <option value="Accessories">Accessories</option>
                <option value="Documents & IDs">Documents & IDs</option>
                <option value="Bags">Bags</option>
                <option value="Clothing">Clothing</option>
                <option value="Books & Stationery">Books & Stationery</option>
                <option value="Keys">Keys</option>
                <option value="Other">Other</option>
              </select>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#0f4c5c]"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between px-5 py-3">
          <p className="text-sm text-slate-500">
            Showing <span className="font-semibold text-slate-800">{filteredPosts.length}</span> of{' '}
            <span className="font-semibold text-slate-800">{posts.length}</span> posts
          </p>

          {(search || statusFilter !== 'all' || typeFilter !== 'all' || categoryFilter !== 'all') && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-[#0f4c5c] hover:underline"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-slate-50">
              <tr className="border-y border-slate-200">
                {['Post', 'Owner', 'Type', 'Category', 'Date', 'Status', 'Actions'].map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredPosts.map((post) => (
                <tr
                  key={post.id}
                  className="transition-colors hover:bg-slate-50"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e6f1f3] text-[#0f4c5c]">
                        <Icon name="box" size={20} />
                      </div>

                      <div>
                        <p className="max-w-[190px] truncate text-sm font-semibold text-slate-800">
                          {post.title}
                        </p>

                        <p className="mt-1 max-w-[190px] truncate text-xs text-slate-500">
                          {post.location}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p className="whitespace-nowrap text-sm font-medium text-slate-700">
                      {post.owner}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {post.email}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      post.type === 'lost'
                        ? 'bg-red-50 text-red-700'
                        : 'bg-sky-50 text-sky-700'
                    }`}>
                      {post.type}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {post.category}
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500">
                    {new Date(post.date).toLocaleDateString('en-GB')}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={post.status} />
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        title="View Details"
                        onClick={() => setSelectedPost(post)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-[#0f4c5c] hover:bg-[#e6f1f3] hover:text-[#0f4c5c]"
                      >
                        <Icon name="eye" size={17} />
                      </button>

                      {post.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            title="Approve Post"
                            onClick={() => openAction(post, 'approve')}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          >
                            <Icon name="check" size={17} />
                          </button>

                          <button
                            type="button"
                            title="Reject Post"
                            onClick={() => openAction(post, 'reject')}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                          >
                            <Icon name="close" size={17} />
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        title="Delete Post"
                        onClick={() => openAction(post, 'delete')}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                      >
                        <Icon name="trash" size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredPosts.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                      <Icon name="search" size={22} />
                    </div>

                    <p className="mt-3 font-semibold text-slate-700">
                      No posts found
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 px-5 py-4">
          <p className="text-xs text-slate-400">
            Post management actions are currently running with demo data.
          </p>
        </div>
      </section>

      {/* Details Modal */}
      {!modalAction && selectedPost && (
        <PostDetailsModal
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
        />
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        action={modalAction}
        post={selectedPost}
        onConfirm={handleConfirmAction}
        onCancel={() => {
          setModalAction(null);
          setSelectedPost(null);
        }}
      />

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[120] flex items-center gap-3 rounded-xl bg-[#0f4c5c] px-5 py-4 text-sm font-medium text-white shadow-lg">
          <Icon name="check" size={19} />
          {toast}
        </div>
      )}

    </div>
  );
}
