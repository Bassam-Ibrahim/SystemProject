import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  confirmClaimReturn,
  fetchMyClaims,
  fetchMyReviewedClaims,
  submitTransactionReview,
} from '../../api/itemsApi';

import { assetUrl } from '../../api/client';

const statusStyles = {
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-blue-100 text-blue-800',
  rejected: 'bg-red-100 text-red-800',
  completed: 'bg-green-100 text-green-800',
};

const formatDate = (value) => {
  if (!value) return 'Not confirmed yet';
  return new Date(value).toLocaleString();
};

function StatusBadge({ status }) {
  const label =
    status === 'approved'
      ? 'APPROVED - AWAITING RETURN'
      : status === 'completed'
        ? 'COMPLETED'
        : status?.toUpperCase() || 'UNKNOWN';

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
        statusStyles[status] || 'bg-slate-100 text-slate-700'
      }`}
    >
      {label}
    </span>
  );
}

function ConfirmationRow({ label, confirmedAt }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-slate-600">{label}</span>

      {confirmedAt ? (
        <span className="font-semibold text-green-700">
          Confirmed
        </span>
      ) : (
        <span className="font-medium text-amber-700">
          Waiting
        </span>
      )}
    </div>
  );
}

export default function MyClaimsPage() {
  const [claims, setClaims] = useState([]);
  const [reviewedClaimIds, setReviewedClaimIds] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [confirmingId, setConfirmingId] = useState(null);
  const [reviewingId, setReviewingId] = useState(null);

  const [reviewForms, setReviewForms] = useState({});

  const loadClaims = useCallback(async () => {
    try {
      setError('');

      const [claimsData, reviewedIds] = await Promise.all([
        fetchMyClaims(),
        fetchMyReviewedClaims(),
      ]);

      setClaims(claimsData);
      setReviewedClaimIds(reviewedIds);
    } catch (err) {
      setError(err.message || 'Failed to load claims.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  const handleConfirmReturn = async (claimId) => {
    const accepted = window.confirm(
      'Are you sure you want to confirm that the item has been handed over / received?'
    );

    if (!accepted) return;

    try {
      setConfirmingId(claimId);
      setActionError('');

      const response = await confirmClaimReturn(claimId);

      await loadClaims();

      window.alert(
        response.message || 'Your confirmation has been saved.'
      );
    } catch (err) {
      setActionError(
        err.message || 'Could not confirm the return.'
      );
    } finally {
      setConfirmingId(null);
    }
  };

  const handleReviewChange = (claimId, field, value) => {
    setReviewForms((previous) => ({
      ...previous,
      [claimId]: {
        rating: 5,
        comment: '',
        ...previous[claimId],
        [field]: value,
      },
    }));
  };

  const handleSubmitReview = async (claimId) => {
    const form = reviewForms[claimId] || {
      rating: 5,
      comment: '',
    };

    if (form.comment.trim().length < 5) {
      setActionError(
        'Your review must contain at least 5 characters.'
      );
      return;
    }

    try {
      setReviewingId(claimId);
      setActionError('');

      await submitTransactionReview(claimId, {
        rating: Number(form.rating),
        comment: form.comment.trim(),
      });

      setReviewedClaimIds((previous) => [
        ...previous,
        claimId,
      ]);

      setReviewForms((previous) => ({
        ...previous,
        [claimId]: {
          ...form,
          submitted: true,
        },
      }));
    } catch (err) {
      setActionError(
        err.message || 'Could not submit your review.'
      );
    } finally {
      setReviewingId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-500">
        Loading your claims...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-[#0f4c5c]">
          My Claims
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Follow your submitted requests and requests received on your posts.
        </p>
      </header>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}

          <button
            type="button"
            onClick={loadClaims}
            className="ml-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {actionError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {!error && claims.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-slate-700">
            No claims found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Claims you submit or receive on your posts will appear here.
          </p>

          <Link
            to="/items"
            className="mt-5 inline-flex rounded-lg bg-[#0f4c5c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0c3f4d]"
          >
            Browse Items
          </Link>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {claims.map((claim) => {
          const item = claim.item;
          const isClaimant = claim.role === 'claimant';

          const otherPerson = isClaimant
            ? claim.postOwner
            : claim.claimant;

          const isCompleted = Boolean(claim.completedAt);

          const hasReviewed = reviewedClaimIds.includes(
            claim.id
          );

          const form = reviewForms[claim.id] || {
            rating: 5,
            comment: '',
          };

          const displayStatus = isCompleted
            ? 'completed'
            : claim.status;

          return (
            <article
              key={claim.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              {item?.imageUrl && (
                <img
                  src={assetUrl(item.imageUrl)}
                  alt={item.title || 'Item'}
                  className="h-48 w-full object-cover"
                />
              )}

              <div className="space-y-4 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    {isClaimant
                      ? 'Request submitted by you'
                      : 'Request received on your post'}
                  </span>

                  <StatusBadge status={displayStatus} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-[#0f4c5c]">
                    {item?.title || 'Item no longer available'}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {item?.category || 'Unknown category'}
                    {item?.location ? ` • ${item.location}` : ''}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {claim.claimKind === 'found-report'
                      ? 'Found report'
                      : 'Ownership claim'}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">
                    {isClaimant
                      ? 'Post owner'
                      : 'Person who submitted the claim'}
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {otherPerson?.fullName || 'User'}
                  </p>

                  {otherPerson?.phone && (
                    <a
                      href={`tel:${otherPerson.phone}`}
                      className="mt-1 inline-block text-sm text-[#0f4c5c] hover:underline"
                    >
                      {otherPerson.phone}
                    </a>
                  )}
                </div>

                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-xs font-semibold text-slate-500">
                    Claim description
                  </p>

                  <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                    {claim.note || 'No description provided.'}
                  </p>

                  {claim.evidenceImage && (
                    <img
                      src={assetUrl(claim.evidenceImage)}
                      alt="Claim evidence"
                      className="mt-3 max-h-40 w-full rounded-lg object-contain"
                    />
                  )}
                </div>

                <div className="space-y-2 rounded-lg border border-slate-200 p-3">
                  <p className="mb-2 text-sm font-semibold text-slate-800">
                    Return confirmation
                  </p>

                  <ConfirmationRow
                    label="Post owner"
                    confirmedAt={claim.postOwnerConfirmedAt}
                  />

                  <ConfirmationRow
                    label="Claimant"
                    confirmedAt={claim.claimantConfirmedAt}
                  />

                  {claim.completedAt && (
                    <p className="pt-2 text-xs font-semibold text-green-700">
                      Completed on {formatDate(claim.completedAt)}
                    </p>
                  )}
                </div>

                {claim.status === 'pending' && (
                  <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                    Waiting for the admin to review this claim.
                  </p>
                )}

                {claim.status === 'rejected' && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    This claim was rejected by the admin.
                  </p>
                )}

                {claim.status === 'approved' && !isCompleted && (
                  <div className="space-y-3">
                    <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                      Admin approved this claim. Both parties must confirm the actual return.
                    </p>

                    {claim.canConfirmReturn ? (
                      <button
                        type="button"
                        onClick={() => handleConfirmReturn(claim.id)}
                        disabled={confirmingId === claim.id}
                        className="w-full rounded-lg bg-[#0f4c5c] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0c3f4d] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {confirmingId === claim.id
                          ? 'Confirming...'
                          : 'Confirm Item Return'}
                      </button>
                    ) : (
                      <p className="text-center text-sm font-medium text-green-700">
                        You have confirmed. Waiting for the other party.
                      </p>
                    )}
                  </div>
                )}

                {isCompleted && (
                  <div className="space-y-3 rounded-lg border border-green-200 bg-green-50 p-4">
                    <div className="text-center text-sm font-semibold text-green-800">
                      ✓ Return completed successfully.
                    </div>

                    {hasReviewed ? (
                      <p className="text-center text-sm font-medium text-green-700">
                        You have already reviewed this participant. Thank you!
                      </p>
                    ) : (
                      <div className="space-y-3">
                        <div>
                          <h3 className="font-semibold text-[#0f4c5c]">
                            Rate your experience
                          </h3>

                          <p className="mt-1 text-sm text-slate-600">
                            Share your experience with {otherPerson?.fullName || 'the other participant'}.
                          </p>
                        </div>

                        <label className="block text-sm font-medium text-slate-700">
                          Rating
                        </label>

                        <select
                          value={form.rating}
                          onChange={(event) =>
                            handleReviewChange(
                              claim.id,
                              'rating',
                              Number(event.target.value)
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                        >
                          {[5, 4, 3, 2, 1].map((number) => (
                            <option key={number} value={number}>
                              {number} Star{number > 1 ? 's' : ''}
                            </option>
                          ))}
                        </select>

                        <textarea
                          value={form.comment}
                          onChange={(event) =>
                            handleReviewChange(
                              claim.id,
                              'comment',
                              event.target.value
                            )
                          }
                          maxLength={500}
                          rows={3}
                          placeholder="Write your review (at least 5 characters)..."
                          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
                        />

                        <button
                          type="button"
                          onClick={() => handleSubmitReview(claim.id)}
                          disabled={
                            reviewingId === claim.id ||
                            form.comment.trim().length < 5
                          }
                          className="w-full rounded-lg bg-[#0f4c5c] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0c3f4d] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {reviewingId === claim.id
                            ? 'Submitting...'
                            : 'Submit Review'}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-400">
                  <span>
                    Submitted: {formatDate(claim.createdAt)}
                  </span>

                  {item?.id && (
                    <Link
                      to={`/items/${item.id}`}
                      className="font-semibold text-[#0f4c5c] hover:underline"
                    >
                      View item
                    </Link>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}