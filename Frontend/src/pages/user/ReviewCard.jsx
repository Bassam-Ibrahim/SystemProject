import { formatDate } from '../../data/constants';

export function Stars({ value, size = 18 }) {
  return (
    <span
      className="inline-flex gap-0.5"
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((number) => (
        <svg
          key={number}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          className={
            number <= Math.round(value)
              ? 'text-[#e8a23a]'
              : 'text-slate-300'
          }
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z" />
        </svg>
      ))}
    </span>
  );
}

export default function ReviewCard({ review }) {
  const author =
    review.author?.fullName ||
    review.author ||
    'Anonymous';

  const recipient =
    review.recipient?.fullName ||
    review.recipient ||
    '';

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e6f1f3] font-bold text-[#0f4c5c]">
            {author.charAt(0).toUpperCase()}
          </div>

          <div>
            <p className="font-semibold text-[#0c3f4d]">
              {author}
            </p>

            <p className="text-xs text-slate-500">
              {formatDate(review.createdAt)}
            </p>

            {recipient && (
              <p className="mt-1 text-xs text-slate-500">
                Reviewed {recipient}
              </p>
            )}
          </div>
        </div>

        <Stars value={review.rating} />
      </div>

      <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
        {review.comment}
      </p>
    </article>
  );
}