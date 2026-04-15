import { describe, it, expect } from 'vitest';
import { users, jobs, contracts, UserRole, JobStatus, ContractStatus } from '@/lib/db/schema';

describe('Database Schema', () => {
  it('exports users table', () => {
    expect(users).toBeDefined();
  });

  it('exports jobs table', () => {
    expect(jobs).toBeDefined();
  });

  it('exports contracts table', () => {
    expect(contracts).toBeDefined();
  });

  it('defines UserRole enum values', () => {
    expect(UserRole.CLIENT).toBe('client');
    expect(UserRole.FREELANCER).toBe('freelancer');
    expect(UserRole.BOTH).toBe('both');
  });

  it('defines JobStatus enum values', () => {
    expect(JobStatus.OPEN).toBe('open');
    expect(JobStatus.IN_PROGRESS).toBe('in_progress');
    expect(JobStatus.COMPLETED).toBe('completed');
    expect(JobStatus.CANCELLED).toBe('cancelled');
  });

  it('defines ContractStatus enum values', () => {
    expect(ContractStatus.DRAFT).toBe('draft');
    expect(ContractStatus.ACTIVE).toBe('active');
    expect(ContractStatus.COMPLETED).toBe('completed');
  });
});
