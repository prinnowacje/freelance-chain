import { describe, it, expect } from 'vitest';
import { cn } from '@/lib/utils';

describe('cn utility', () => {
  it('merges class names', () => {
    const result = cn('px-4', 'py-2');
    expect(result).toBe('px-4 py-2');
  });

  it('handles conditional classes', () => {
    const result = cn('base', false && 'hidden', 'active');
    expect(result).toBe('base active');
  });

  it('merges tailwind conflicts correctly', () => {
    const result = cn('px-4', 'px-6');
    expect(result).toBe('px-6');
  });
});
