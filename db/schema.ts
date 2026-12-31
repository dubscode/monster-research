import {
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp
} from 'drizzle-orm/pg-core';

import type { Game, Player } from '@/lib/game/rules';
import type { Reactions } from '@/lib/game/reactions';
import { sql } from 'drizzle-orm';

const id = text('id')
  .primaryKey()
  .default(sql`gen_random_uuid()`);
const createdAt = timestamp('created_at', { withTimezone: true })
  .notNull()
  .defaultNow();

export const monsters = pgTable(
  'monsters',
  {
    id,
    createdAt,
    name: text('name').notNull(),
    abilities: text('abilities').array().notNull(),
    appearance: text('appearance').notNull(),
    averageLifespan: doublePrecision('average_lifespan').notNull(),
    biography: text('biography').notNull(),
    eatingHabits: text('eating_habits').array().notNull(),
    estimatedPopulation: doublePrecision('estimated_population').notNull(),
    favoriteFoods: text('favorite_foods').array().notNull(),
    habitat: text('habitat'),
    homeOrigin: text('home_origin').notNull(),
    imageUrl: text('image_url'),
    imagePrompt: text('image_prompt'),
    notes: text('notes'),
    offspringSurvivalRate: doublePrecision('offspring_survival_rate').notNull(),
    rarity: text('rarity').notNull(),
    reproductionBehavior: text('reproduction_behavior').notNull(),
    reproductiveSeason: text('reproductive_season'),
    safetyLevel: text('safety_level', {
      enum: ['SAFE', 'DANGEROUS']
    }).notNull(),
    similarMonsters: text('similar_monsters').array().notNull(),
    size: text('size').notNull(),
    threatLevel: doublePrecision('threat_level').notNull(),
    typicalBehavior: text('typical_behavior').notNull(),
    variations: text('variations').array().notNull(),
    weaknesses: text('weaknesses').array().notNull(),
    countdownTimer: integer('countdown_timer').notNull().default(0),
    dangerousVotes: integer('dangerous_votes').notNull().default(0),
    safeVotes: integer('safe_votes').notNull().default(0),
    generationId: text('generation_id')
  },
  (table) => [index('monsters_safe_votes_idx').on(table.safeVotes)]
);

export const tokenLogs = pgTable('token_logs', {
  id,
  createdAt,
  promptTokens: integer('prompt_tokens').notNull(),
  completionTokens: integer('completion_tokens').notNull(),
  totalTokens: integer('total_tokens').notNull(),
  generationId: text('generation_id').notNull(),
  userId: text('user_id').notNull().default('unknown'),
  generatedObject: jsonb('generated_object')
});

export const matches = pgTable(
  'matches',
  {
    id,
    createdAt,
    movedAt: timestamp('moved_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    code: text('code').notNull().unique(),
    version: integer('version').notNull().default(0),
    hostId: text('host_id').notNull(),
    guestId: text('guest_id'),
    host: jsonb('host').$type<Player>().notNull(),
    game: jsonb('game').$type<Game>(),
    reactions: jsonb('reactions')
      .$type<Reactions>()
      .notNull()
      .default([null, null])
  },
  (table) => [index('matches_created_at_idx').on(table.createdAt)]
);

export type Monster = typeof monsters.$inferSelect;
export type Match = typeof matches.$inferSelect;
