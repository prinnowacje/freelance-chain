'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export type TransactionStatus = 'idle' | 'confirming' | 'pending' | 'success' | 'error';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  details?: { label: string; value: string }[];
  onConfirm: () => Promise<string>; // Returns transaction hash
  onSuccess?: (txHash: string) => void;
}

export function TransactionModal({
  isOpen,
  onClose,
  title,
  description,
  details = [],
  onConfirm,
  onSuccess,
}: TransactionModalProps) {
  const [status, setStatus] = useState<TransactionStatus>('idle');
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      // Reset state when modal closes
      setStatus('idle');
      setTxHash(null);
      setError(null);
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    setStatus('confirming');
    setError(null);

    try {
      setStatus('pending');
      const hash = await onConfirm();
      setTxHash(hash);
      setStatus('success');
      onSuccess?.(hash);
    } catch (err: any) {
      setError(err.message || 'Transakcja nie powiodła się');
      setStatus('error');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={status === 'idle' || status === 'error' ? onClose : undefined}
      />

      {/* Modal */}
      <Card className="relative z-10 w-full max-w-md mx-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {status === 'success' && <span className="text-green-500">✓</span>}
            {status === 'error' && <span className="text-red-500">✕</span>}
            {status === 'pending' && (
              <div className="animate-spin w-5 h-5 border-2 border-accent border-t-transparent rounded-full" />
            )}
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Idle state - show confirmation */}
          {status === 'idle' && (
            <>
              <p className="text-secondary">{description}</p>

              {details.length > 0 && (
                <div className="space-y-2 p-3 bg-slate-50 rounded-lg">
                  {details.map((detail, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-secondary">{detail.label}:</span>
                      <span className="text-primary font-medium">{detail.value}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  Będziesz musiał potwierdzić tę transakcję w swoim portfelu.
                </p>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <Button variant="secondary" onClick={onClose}>
                  Anuluj
                </Button>
                <Button onClick={handleConfirm}>
                  Potwierdź
                </Button>
              </div>
            </>
          )}

          {/* Confirming state */}
          {status === 'confirming' && (
            <div className="text-center py-4">
              <div className="animate-spin w-10 h-10 border-3 border-accent border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-primary font-medium">Otwieranie portfela...</p>
              <p className="text-secondary text-sm mt-2">
                Potwierdź transakcję w MetaMask
              </p>
            </div>
          )}

          {/* Pending state */}
          {status === 'pending' && (
            <div className="text-center py-4">
              <div className="animate-spin w-10 h-10 border-3 border-accent border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-primary font-medium">Przetwarzanie transakcji...</p>
              <p className="text-secondary text-sm mt-2">
                Oczekiwanie na potwierdzenie sieci
              </p>
            </div>
          )}

          {/* Success state */}
          {status === 'success' && (
            <div className="text-center py-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 text-2xl">✓</span>
              </div>
              <p className="text-primary font-medium mb-2">Transakcja zakończona!</p>
              {txHash && (
                <a
                  href={`https://amoy.polygonscan.com/tx/${txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent text-sm hover:underline"
                >
                  Zobacz na PolygonScan →
                </a>
              )}
              <div className="pt-4">
                <Button onClick={onClose}>Zamknij</Button>
              </div>
            </div>
          )}

          {/* Error state */}
          {status === 'error' && (
            <div className="text-center py-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-red-600 text-2xl">✕</span>
              </div>
              <p className="text-primary font-medium mb-2">Błąd transakcji</p>
              <p className="text-red-600 text-sm mb-4">{error}</p>
              <div className="flex gap-3 justify-center">
                <Button variant="secondary" onClick={onClose}>
                  Zamknij
                </Button>
                <Button onClick={handleConfirm}>
                  Spróbuj ponownie
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
