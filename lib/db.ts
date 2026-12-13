import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { pgTable, text, integer, timestamp, boolean } from 'drizzle-orm/pg-core';

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql);

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name'),
  email: text('email').unique(),
  image: text('image'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const tracks = pgTable('tracks', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id),
  title: text('title').notNull(),
  artist: text('artist').notNull(),
  album: text('album'),
  src: text('src').notNull(), // R2 URL or m3u8
  duration: integer('duration').notNull(),
  codec: text('codec'),
  bitrate: integer('bitrate'),
  lufs: integer('lufs'),
  cover: text('cover'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const comments = pgTable('comments', {
  id: text('id').primaryKey(),
  trackId: text('track_id').references(() => tracks.id, { onDelete: 'cascade' }),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }),
  text: text('text').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const lyrics = pgTable('lyrics', {
  trackId: text('track_id').primaryKey().references(() => tracks.id, { onDelete: 'cascade' }),
  lrc: text('lrc').notNull(),
});
