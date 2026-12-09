import { integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const agents = sqliteTable('agents', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  model: text('model').notNull(),
  notes: text('notes').notNull().default(''),
  status: text('status', { enum: ['active', 'inactive'] })
    .notNull()
    .default('active'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const ailments = sqliteTable('ailments', {
  id: text('id').primaryKey(),
  agentId: text('agent_id')
    .notNull()
    .references(() => agents.id),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  status: text('status', { enum: ['open', 'resolved'] })
    .notNull()
    .default('open'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const therapies = sqliteTable('therapies', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  status: text('status', { enum: ['active', 'archived'] })
    .notNull()
    .default('active'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const therapyAgents = sqliteTable(
  'therapy_agents',
  {
    therapyId: text('therapy_id')
      .notNull()
      .references(() => therapies.id),
    agentId: text('agent_id')
      .notNull()
      .references(() => agents.id),
  },
  (table) => [primaryKey({ columns: [table.therapyId, table.agentId] })],
);

export const therapyAilments = sqliteTable(
  'therapy_ailments',
  {
    therapyId: text('therapy_id')
      .notNull()
      .references(() => therapies.id),
    ailmentId: text('ailment_id')
      .notNull()
      .references(() => ailments.id),
  },
  (table) => [primaryKey({ columns: [table.therapyId, table.ailmentId] })],
);

export const appointments = sqliteTable(
  'appointments',
  {
    id: text('id').primaryKey(),
    agentId: text('agent_id')
      .notNull()
      .references(() => agents.id),
    therapyId: text('therapy_id')
      .notNull()
      .references(() => therapies.id),
    scheduledAt: text('scheduled_at').notNull(),
    durationMinutes: integer('duration_minutes').notNull().default(30),
    status: text('status', { enum: ['scheduled', 'completed', 'cancelled'] })
      .notNull()
      .default('scheduled'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
);
