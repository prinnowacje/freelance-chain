'use client';

interface ReviewCardProps {
  rating: number;
  comment: string;
  reviewerName?: string;
  createdAt: number;
}

export function ReviewCard({ rating, comment, reviewerName, createdAt }: ReviewCardProps) {
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('pl-PL', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="p-4 border border-slate-200 rounded-lg">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="flex">
            {[1, 2, 3, 4, 5].map((star) => (
              <span key={star} className="text-sm">
                {star <= rating ? '⭐' : '☆'}
              </span>
            ))}
          </div>
          <span className="font-semibold text-primary">{rating}/5</span>
        </div>
        <span className="text-xs text-secondary">{formatDate(createdAt)}</span>
      </div>

      {comment && (
        <p className="text-sm text-primary">{comment}</p>
      )}

      {reviewerName && (
        <p className="text-xs text-secondary mt-2">
          — {reviewerName}
        </p>
      )}
    </div>
  );
}
