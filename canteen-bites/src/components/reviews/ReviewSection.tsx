import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star, Loader2, Send } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import api from "@/lib/api";

interface ReviewData {
  id: string;
  userId: string;
  itemId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  username: string;
}

interface ReviewSectionProps {
  itemId: string;
}

export const ReviewSection = ({ itemId }: ReviewSectionProps) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<ReviewData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [userReview, setUserReview] = useState<ReviewData | null>(null);

  const fetchReviews = async () => {
    setIsLoading(true);
    try {
      const { data } = await api.get(`/reviews?itemId=${itemId}`);
      const mappedReviews = data.map((r: any) => ({
        id: r._id,
        userId: r.user,
        itemId: r.item,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
        username: r.username
      }));
      setReviews(mappedReviews);

      if (user) {
        const existing = mappedReviews.find((r: ReviewData) => r.userId === user.id);
        if (existing) {
          setUserReview(existing);
          setRating(existing.rating);
          setComment(existing.comment || "");
        }
      }
    } catch (error) {
      console.error("Failed to fetch reviews", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [itemId, user]);

  const handleSubmit = async () => {
    if (!user) {
      toast.error("Please sign in to leave a review");
      return;
    }
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/reviews', {
        rating,
        comment,
        itemId
      });
      toast.success(userReview ? "Review updated!" : "Review submitted!");
      fetchReviews();
    } catch (error: any) {
      console.error("Failed to submit review", error);
      toast.error(error.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : "0";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-semibold">Reviews ({reviews.length})</h2>
        <div className="flex items-center gap-1 text-amber-500">
          <Star className="w-4 h-4 fill-current" />
          <span className="font-medium">{avgRating}</span>
        </div>
      </div>

      {user && (
        <div className="bg-card rounded-xl p-4 shadow-soft space-y-3">
          <p className="text-sm font-medium">{userReview ? "Update your review" : "Write a review"}</p>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
              >
                <Star
                  className={`w-6 h-6 transition-colors ${star <= (hoverRating || rating)
                    ? "fill-amber-500 text-amber-500"
                    : "text-muted-foreground"
                    }`}
                />
              </button>
            ))}
          </div>
          <Textarea
            placeholder="Share your experience..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={2}
          />
          <Button variant="warm" size="sm" onClick={handleSubmit} disabled={submitting}>
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4 mr-1" /> {userReview ? "Update" : "Submit"}</>}
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-4">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">No reviews yet. Be the first!</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div key={review.id} className="bg-card rounded-xl p-4 shadow-soft">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-sm">{review.username}</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-3 h-3 ${star <= review.rating ? "fill-amber-500 text-amber-500" : "text-muted-foreground"}`}
                    />
                  ))}
                </div>
              </div>
              {review.comment && <p className="text-sm text-muted-foreground">{review.comment}</p>}
              <p className="text-xs text-muted-foreground mt-1">
                {new Date(review.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
