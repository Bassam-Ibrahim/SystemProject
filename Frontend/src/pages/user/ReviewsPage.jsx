import { useMemo } from 'react';
import { useItems } from '../../context/ItemsContext';
import ReviewCard, {
  Stars,
} from '../../components/user/ReviewCard';

export default function ReviewsPage() {
  const {
    reviews,
    loading,
    loadError,
  } = useItems();

  const average = useMemo(() => {
    if (!reviews.length) return 0;

    return (
      reviews.reduce(
        (sum, review) => sum + review.rating,
        0
      ) / reviews.length
    );
  }, [reviews]);

  const sorted = useMemo(
    () =>
      [...reviews].sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
      ),
    [reviews]
  );

  if (loading) {
    return (
      <p className="py-16 text-center text-slate-500">
        Loading reviews...
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-[#0c3f4d]">
          Community Reviews
        </h1>

        <p className="mt-1 text-sm text-slate-600">
          Feedback shared by students and staff after completed item handovers.
        </p>
      </header>

      {loadError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {loadError}
        </p>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        {reviews.length > 0 ? (
          <div className="flex items-center gap-4">
            <p className="text-4xl font-bold text-[#0c3f4d]">
              {average.toFixed(1)}
            </p>

            <div>
              <Stars value={average} size={20} />

              <p className="mt-1 text-sm text-slate-500">
                Based on {reviews.length} transaction review
                {reviews.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No transaction reviews yet.
          </p>
        )}
      </section>

      {sorted.length > 0 ? (
        <ul className="space-y-4">
          {sorted.map((review) => (
            <li key={review.id}>
              <ReviewCard review={review} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
          <p className="font-semibold text-slate-700">
            No reviews yet
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Reviews will appear here after completed handovers.
          </p>
        </div>
      )}
    </div>
  );
}