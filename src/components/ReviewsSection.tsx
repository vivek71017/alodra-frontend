import { useState } from "react";
import { StarRating } from "./StarRating";
import { useCreateReview, useProductReviews, useReviewSummary } from "../hooks/useReviews";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../store/ToastContext";

export function ReviewsSection({ productId }: { productId: string }) {
  const { data: summary } = useReviewSummary(productId);
  const { data: reviews, isLoading } = useProductReviews(productId);
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const createReview = useCreateReview(productId);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [showForm, setShowForm] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      showToast("Pick a star rating first", "error");
      return;
    }
    try {
      await createReview.mutateAsync({ rating, comment });
      showToast("Review posted — thank you", "success");
      setRating(0);
      setComment("");
      setShowForm(false);
    } catch (err: any) {
      showToast(err?.response?.data?.error ?? "Could not post your review", "error");
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-5 pb-20">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl mb-1">Reviews</h2>
          {summary && summary.totalReviews > 0 ? (
            <div className="flex items-center gap-2">
              <StarRating value={summary.averageRating} />
              <span className="text-[13px] text-muted">
                {summary.averageRating.toFixed(1)} · {summary.totalReviews} review{summary.totalReviews !== 1 ? "s" : ""}
              </span>
            </div>
          ) : (
            <p className="text-[13px] text-muted">No reviews yet — be the first.</p>
          )}
        </div>
        {isAuthenticated ? (
          <button
            onClick={() => setShowForm((s) => !s)}
            className="text-[12px] uppercase tracking-wide border border-line px-4 py-2 hover:border-ink transition-colors"
          >
            {showForm ? "Cancel" : "Write a review"}
          </button>
        ) : (
          <p className="text-[12px] text-muted">Log in to write a review</p>
        )}
      </div>

      {showForm && (
        <form onSubmit={submit} className="border border-line bg-surface p-5 mb-8 flex flex-col gap-3">
          <StarRating value={rating} onChange={setRating} size={20} />
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="What did you think? (optional)"
            rows={3}
            maxLength={1000}
            className="border border-line px-3 py-2.5 bg-bg resize-none text-[13px]"
          />
          <button
            type="submit"
            disabled={createReview.isPending}
            className="self-start bg-ink text-surface px-5 py-2.5 text-[12px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
          >
            {createReview.isPending ? "Posting..." : "Post review"}
          </button>
        </form>
      )}

      {isLoading && <p className="text-muted text-[13px]">Loading reviews...</p>}

      <div className="flex flex-col gap-5">
        {reviews?.content.map((r) => (
          <div key={r.id} className="border-b border-line pb-5">
            <div className="flex items-center gap-2 mb-1">
              <StarRating value={r.rating} />
              <span className="text-[12px] text-muted">{r.reviewerLabel}</span>
              {r.verifiedPurchase && (
                <span className="text-[10px] uppercase tracking-wide text-moss border border-moss/40 px-1.5 py-0.5">
                  Verified purchase
                </span>
              )}
            </div>
            {r.comment && <p className="text-[13px] text-muted leading-relaxed">{r.comment}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
