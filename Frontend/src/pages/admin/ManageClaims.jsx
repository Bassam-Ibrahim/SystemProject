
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
    clock: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    box: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="M3 8v9l9 5 9-5V8M12 13v9" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
      </>
    ),
    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 13h8M8 17h8" />
      </>
    ),
    image: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 15-5-5L5 21" />
      </>
    ),
    closeModal: <path d="m18 6-12 12M6 6l12 12" />,
    alert: (
      <>
        <path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z" />
        <path d="M12 9v4M12 17h.01" />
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

const initialClaims = [
  {
    id: 1,
    claimant: 'Ahmed Mohamed',
    email: 'ahmed.mohamed@std.cu.edu.eg',
    phone: '01012345678',
    itemTitle: 'Blue Student Backpack',
    postType: 'found',
    postOwner: 'Sara Ahmed',
    category: 'Bags',
    location: 'University Library',
    submittedAt: '2026-11-29',
    status: 'pending',
    description:
      'I believe this backpack belongs to me. It contains my personal notebooks and university materials.',
    evidenceType: 'text',
    evidence:
      'The bag contains three notebooks. One of them has my full name written on the first page. There is also a small keychain attached to the zipper.',
  },
  {
    id: 2,
    claimant: 'Mariam Ali',
    email: 'mariam.ali@std.cu.edu.eg',
    phone: '01112345678',
    itemTitle: 'Black Wireless Headphones',
    postType: 'found',
    postOwner: 'Omar Hassan',
    category: 'Electronics',
    location: 'Faculty of Science',
    submittedAt: '2026-11-28',
    status: 'pending',
    description:
      'These headphones look exactly like mine. I lost them near the lecture hall.',
    evidenceType: 'image',
    evidence: null,
  },
  {
    id: 3,
    claimant: 'Youssef Ibrahim',
    email: 'youssef.ibrahim@cu.edu.eg',
    phone: '01212345678',
    itemTitle: 'Silver Wrist Watch',
    postType: 'found',
    postOwner: 'Nour Mahmoud',
    category: 'Accessories',
    location: 'Central Garden',
    submittedAt: '2026-11-26',
    status: 'approved',
    description:
      'I lost my watch in this area and believe this is the same one.',
    evidenceType: 'text',
    evidence:
      'The back of the watch has my initials engraved on it. I can provide additional information if needed.',
  },
  {
    id: 4,
    claimant: 'Nour Mahmoud',
    email: 'nour.mahmoud@std.cu.edu.eg',
    phone: '01098765432',
    itemTitle: 'Student ID Card',
    postType: 'found',
    postOwner: 'Ahmed Mohamed',
    category: 'Documents & IDs',
    location: 'Faculty of Engineering',
    submittedAt: '2026-11-24',
    status: 'rejected',
    description:
      'I think this ID card may be mine.',
    evidenceType: 'text',
    evidence:
      'I could not provide enough identifying details to verify ownership.',
  },
  {
    id: 5,
    claimant: 'Sara Ahmed',
    email: 'sara.ahmed@std.cu.edu.eg',
    phone: '01155556666',
    itemTitle: 'Car Keys',
    postType: 'found',
    postOwner: 'Mostafa Adel',
    category: 'Keys',
    location: 'Main Gate',
    submittedAt: '2026-11-30',
    status: 'pending',
    description:
      'I lost a similar set of keys near the main gate.',
    evidenceType: 'text',
    evidence:
      'There are two keys and a red keychain. I can identify the brand of the key cover.',
  },
];

const statusLabels = {
  pending: 'Pending Review',
  approved: 'Approved',
  rejected: 'Rejected',
};

const statusStyles = {
  pending: 'bg-amber-50 text-amber-800',
  approved: 'bg-emerald-50 text-emerald-800',
  rejected: 'bg-red-50 text-red-700',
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
    <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}>
      {statusLabels[status]}
    </span>
  );
}

function ClaimDetailsModal({ claim, onClose }) {
  if (!claim) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">

        {/* Modal Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#0f4c5c]">
              Ownership Claim Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review claimant information and submitted evidence.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            aria-label="Close"
          >
            <Icon name="closeModal" />
          </button>
        </div>

        {/* Status */}
        <div className="mt-5">
          <StatusBadge status={claim.status} />
        </div>

        {/* Claimant */}
        <div className="mt-5 rounded-xl bg-slate-50 p-4">
          <h3 className="mb-4 text-sm font-bold text-slate-800">
            Claimant Information
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-400">Full Name</p>
              <p className="mt-1 text-sm font-semibold text-slate-700">
                {claim.claimant}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Email Address</p>
              <p className="mt-1 break-all text-sm font-semibold text-slate-700">
                {claim.email}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Phone Number</p>
              <p className="mt-1 text-sm font-semibold text-slate-700">
                {claim.phone}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Submission Date</p>
              <p className="mt-1 text-sm font-semibold text-slate-700">
                {new Date(claim.submittedAt).toLocaleDateString('en-GB')}
              </p>
            </div>
          </div>
        </div>

        {/* Item Information */}
        <div className="mt-5 rounded-xl border border-slate-200 p-4">
          <h3 className="mb-4 text-sm font-bold text-slate-800">
            Item Information
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-400">Item Name</p>
              <p className="mt-1 text-sm font-semibold text-slate-700">
                {claim.itemTitle}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Category</p>
              <p className="mt-1 text-sm font-semibold text-slate-700">
                {claim.category}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Post Type</p>
              <p className="mt-1 text-sm font-semibold capitalize text-slate-700">
                {claim.postType}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Post Owner</p>
              <p className="mt-1 text-sm font-semibold text-slate-700">
                {claim.postOwner}
              </p>
            </div>

            <div className="sm:col-span-2">
              <p className="text-xs text-slate-400">Item Location</p>
              <p className="mt-1 text-sm font-semibold text-slate-700">
                {claim.location}
              </p>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-400">Claim Description</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {claim.description}
            </p>
          </div>
        </div>

        {/* Evidence */}
        <div className="mt-5 rounded-xl border border-[#0f4c5c]/20 bg-[#f4f8f8] p-4">
          <div className="flex items-center gap-2">
            <Icon name="file" className="text-[#0f4c5c]" />
            <h3 className="text-sm font-bold text-[#0f4c5c]">
              Submitted Evidence
            </h3>
          </div>

          {claim.evidenceType === 'image' && claim.evidence ? (
            <img
              src={claim.evidence}
              alt="Ownership evidence"
              className="mt-4 max-h-64 w-full rounded-lg border border-slate-200 bg-white object-contain"
            />
          ) : claim.evidenceType === 'image' ? (
            <div className="mt-4 flex h-36 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white text-slate-400">
              <Icon name="image" size={30} />
              <p className="text-sm">No evidence image attached in demo data</p>
            </div>
          ) : (
            <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm leading-7 text-slate-600">
                {claim.evidence}
              </p>
            </div>
          )}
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

function ConfirmModal({ action, claim, onConfirm, onCancel }) {
  if (!action || !claim) return null;

  const content = {
    approve: {
      title: 'Approve Ownership Claim',
      message: `Are you sure that ${claim.claimant} has provided sufficient evidence to claim "${claim.itemTitle}"?`,
      button: 'Approve Claim',
      color: 'bg-emerald-600 hover:bg-emerald-700',
    },
    reject: {
      title: 'Reject Ownership Claim',
      message: `Are you sure you want to reject ${claim.claimant}'s ownership claim for "${claim.itemTitle}"?`,
      button: 'Reject Claim',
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
          <Icon name={action === 'approve' ? 'check' : 'alert'} />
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

export default function ManageClaims() {
  const [claims, setClaims] = useState(initialClaims);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [modalAction, setModalAction] = useState(null);
  const [toast, setToast] = useState('');

  const stats = useMemo(() => ({
    total: claims.length,
    pending: claims.filter((claim) => claim.status === 'pending').length,
    approved: claims.filter((claim) => claim.status === 'approved').length,
    rejected: claims.filter((claim) => claim.status === 'rejected').length,
  }), [claims]);

  const filteredClaims = useMemo(() => {
    const term = search.trim().toLowerCase();

    return claims.filter((claim) => {
      const matchesSearch =
        claim.claimant.toLowerCase().includes(term) ||
        claim.itemTitle.toLowerCase().includes(term) ||
        claim.email.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === 'all' || claim.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [claims, search, statusFilter]);

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 3000);
  };

  const openAction = (claim, action) => {
    setSelectedClaim(claim);
    setModalAction(action);
  };

  const handleConfirmAction = () => {
    if (!selectedClaim || !modalAction) return;

    const newStatus =
      modalAction === 'approve' ? 'approved' : 'rejected';

    setClaims((current) =>
      current.map((claim) =>
        claim.id === selectedClaim.id
          ? { ...claim, status: newStatus }
          : claim
      )
    );

    showToast(
      modalAction === 'approve'
        ? 'Ownership claim approved successfully.'
        : 'Ownership claim rejected successfully.'
    );

    setModalAction(null);
    setSelectedClaim(null);
  };

  return (
    <div className="space-y-7">

      {/* Heading */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0f4c5c]">
            Ownership Claims
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Review ownership requests and verify submitted evidence.
          </p>
        </div>

        <span className="w-fit rounded-lg bg-[#e6f1f3] px-3 py-2 text-xs font-semibold text-[#0f4c5c]">
          Demo Data
        </span>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Claims"
          value={stats.total}
          icon="file"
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

      {/* Claims Management */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        {/* Search and Filter */}
        <div className="border-b border-slate-200 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                All Ownership Claims
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Review requests submitted by users.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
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
                  placeholder="Search claims..."
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none focus:border-[#0f4c5c] focus:ring-2 focus:ring-[#0f4c5c]/10 sm:w-64"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#0f4c5c] sm:w-44"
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
            Showing <span className="font-semibold text-slate-800">{filteredClaims.length}</span> of{' '}
            <span className="font-semibold text-slate-800">{claims.length}</span> claims
          </p>

          {(search || statusFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
              }}
              className="text-xs font-semibold text-[#0f4c5c] hover:underline"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-slate-50">
              <tr className="border-y border-slate-200">
                {[
                  'Claimant',
                  'Item',
                  'Post Owner',
                  'Submitted Date',
                  'Status',
                  'Actions',
                ].map((heading) => (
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
              {filteredClaims.map((claim) => (
                <tr
                  key={claim.id}
                  className="transition-colors hover:bg-slate-50"
                >
                  <td className="px-5 py-4">
                    <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                      {claim.claimant}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {claim.email}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                      {claim.itemTitle}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {claim.category}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="whitespace-nowrap text-sm text-slate-700">
                      {claim.postOwner}
                    </p>
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500">
                    {new Date(claim.submittedAt).toLocaleDateString('en-GB')}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={claim.status} />
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        title="Review Claim"
                        onClick={() => setSelectedClaim(claim)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-[#0f4c5c] hover:bg-[#e6f1f3] hover:text-[#0f4c5c]"
                      >
                        <Icon name="eye" size={17} />
                      </button>

                      {claim.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            title="Approve Claim"
                            onClick={() => openAction(claim, 'approve')}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          >
                            <Icon name="check" size={17} />
                          </button>

                          <button
                            type="button"
                            title="Reject Claim"
                            onClick={() => openAction(claim, 'reject')}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                          >
                            <Icon name="close" size={17} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredClaims.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                      <Icon name="search" size={22} />
                    </div>

                    <p className="mt-3 font-semibold text-slate-700">
                      No claims found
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
            Ownership claim actions are currently running with demo data.
          </p>
        </div>
      </section>

      {/* Claim Details */}
      {!modalAction && selectedClaim && (
        <ClaimDetailsModal
          claim={selectedClaim}
          onClose={() => setSelectedClaim(null)}
        />
      )}

      {/* Confirmation */}
      <ConfirmModal
        action={modalAction}
        claim={selectedClaim}
        onConfirm={handleConfirmAction}
        onCancel={() => {
          setModalAction(null);
          setSelectedClaim(null);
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
