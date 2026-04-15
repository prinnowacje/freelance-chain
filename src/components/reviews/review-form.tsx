'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface ReviewFormProps {
  contractId: string;
  revieweeName: string;
  onSuccess?: () => void;
}

export function ReviewForm({ contractId, revieweeName, onSuccess }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (rating === 0) {
      setError('Wybierz ocenę');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractId,
          rating,
          comment,
        }),
      });

      if (response.ok) {
        setSubmitted(true);
        onSuccess?.();
      } else {
        const data = await response.json() as { error: string };
        setError(data.error || 'Nie udało się wysłać oceny');
      }
    } catch (err) {
      setError('Błąd połączenia');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <div className="text-4xl mb-3">🎉</div>
          <h3 className="text-lg font-semibold text-primary mb-2">
            Dziękujemy za ocenę!
          </h3>
          <p className="text-secondary">
            Twoja opinia pomoże innym użytkownikom platformy.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Oceń współpracę</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-secondary">
          Jak oceniasz współpracę z <span className="font-medium text-primary">{revieweeName}</span>?
        </p>

        {/* Star rating */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-secondary mr-2">Ocena:</span>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="text-3xl transition-transform hover:scale-110 focus:outline-none"
              >
                {star <= (hoverRating || rating) ? '⭐' : '☆'}
              </button>
            ))}
          </div>
          {rating > 0 && (
            <span className="text-sm text-secondary ml-2">
              {rating === 1 && 'Słabo'}
              {rating === 2 && 'Poniżej oczekiwań'}
              {rating === 3 && 'W porządku'}
              {rating === 4 && 'Dobrze'}
              {rating === 5 && 'Świetnie!'}
            </span>
          )}
        </div>

        {/* Comment */}
        <div>
          <label className="text-sm text-secondary block mb-2">
            Komentarz (opcjonalnie):
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Opisz swoje doświadczenie ze współpracy..."
            className="w-full px-3 py-2 border border-slate-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
            rows={3}
          />
        </div>

        {error && (
          <p className="text-red-600 text-sm">{error}</p>
        )}

        <div className="flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={submitting || rating === 0}
          >
            {submitting ? 'Wysyłanie...' : 'Wyślij ocenę'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
