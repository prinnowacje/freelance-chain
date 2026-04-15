import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

// Enums as const objects (SQLite doesn't support native enums)
export const UserRole = {
  CLIENT: 'client',
  FREELANCER: 'freelancer',
  BOTH: 'both',
} as const;

export const JobStatus = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

export const ContractStatus = {
  DRAFT: 'draft',
  AWAITING_SIGNATURES: 'awaiting_signatures',
  AWAITING_FUNDING: 'awaiting_funding',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  DISPUTED: 'disputed',
  CANCELLED: 'cancelled',
} as const;

export const MilestoneStatus = {
  PENDING: 'pending',
  SUBMITTED: 'submitted',
  APPROVED: 'approved',
  DISPUTED: 'disputed',
} as const;

// Tables
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').unique(),
  passwordHash: text('password_hash'),
  walletAddress: text('wallet_address').unique(),
  name: text('name'),
  bio: text('bio'),
  role: text('role').default(UserRole.BOTH),
  skills: text('skills'), // JSON array
  portfolioUrls: text('portfolio_urls'), // JSON array
  avatarUrl: text('avatar_url'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const jobs = sqliteTable('jobs', {
  id: text('id').primaryKey(),
  clientId: text('client_id').references(() => users.id),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category'),
  budgetUsdc: integer('budget_usdc').notNull(),
  deadlineDays: integer('deadline_days').notNull(),
  status: text('status').default(JobStatus.OPEN),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const jobMilestones = sqliteTable('job_milestones', {
  id: text('id').primaryKey(),
  jobId: text('job_id').references(() => jobs.id),
  title: text('title').notNull(),
  amountUsdc: integer('amount_usdc').notNull(),
  orderIndex: integer('order_index').notNull(),
});

export const applications = sqliteTable('applications', {
  id: text('id').primaryKey(),
  jobId: text('job_id').references(() => jobs.id),
  freelancerId: text('freelancer_id').references(() => users.id),
  message: text('message'),
  proposedPriceUsdc: integer('proposed_price_usdc'),
  proposedDays: integer('proposed_days'),
  status: text('status').default('pending'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const contracts = sqliteTable('contracts', {
  id: text('id').primaryKey(),
  jobId: text('job_id').references(() => jobs.id),
  clientId: text('client_id').references(() => users.id),
  freelancerId: text('freelancer_id').references(() => users.id),
  contractAddress: text('contract_address'),
  totalAmountUsdc: integer('total_amount_usdc'),
  status: text('status').default(ContractStatus.DRAFT),
  clientSignedAt: integer('client_signed_at', { mode: 'timestamp' }),
  freelancerSignedAt: integer('freelancer_signed_at', { mode: 'timestamp' }),
  fundedAt: integer('funded_at', { mode: 'timestamp' }),
  completedAt: integer('completed_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const milestones = sqliteTable('milestones', {
  id: text('id').primaryKey(),
  contractId: text('contract_id').references(() => contracts.id),
  title: text('title').notNull(),
  amountUsdc: integer('amount_usdc').notNull(),
  orderIndex: integer('order_index').notNull(),
  status: text('status').default(MilestoneStatus.PENDING),
  submittedAt: integer('submitted_at', { mode: 'timestamp' }),
  approvedAt: integer('approved_at', { mode: 'timestamp' }),
  fileUrls: text('file_urls'), // JSON array
});

export const messages = sqliteTable('messages', {
  id: text('id').primaryKey(),
  contractId: text('contract_id').references(() => contracts.id),
  senderId: text('sender_id').references(() => users.id),
  content: text('content'),
  fileUrl: text('file_url'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
  readAt: integer('read_at', { mode: 'timestamp' }),
});

export const NotificationType = {
  NEW_MESSAGE: 'new_message',
  CONTRACT_CREATED: 'contract_created',
  MILESTONE_FUNDED: 'milestone_funded',
  MILESTONE_SUBMITTED: 'milestone_submitted',
  MILESTONE_RELEASED: 'milestone_released',
  APPLICATION_RECEIVED: 'application_received',
  APPLICATION_ACCEPTED: 'application_accepted',
} as const;

export const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id),
  type: text('type').notNull(),
  title: text('title').notNull(),
  message: text('message'),
  link: text('link'),
  read: integer('read').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const reviews = sqliteTable('reviews', {
  id: text('id').primaryKey(),
  contractId: text('contract_id').references(() => contracts.id),
  reviewerId: text('reviewer_id').references(() => users.id),
  revieweeId: text('reviewee_id').references(() => users.id),
  rating: integer('rating'),
  comment: text('comment'),
  revealed: integer('revealed').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Job = typeof jobs.$inferSelect;
export type NewJob = typeof jobs.$inferInsert;
export type Contract = typeof contracts.$inferSelect;
export type NewContract = typeof contracts.$inferInsert;
export type Message = typeof messages.$inferSelect;
export type NewMessage = typeof messages.$inferInsert;
export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;
