import { drizzle } from 'drizzle-orm/d1';
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('user', {
  id: text('id').primaryKey(),
  name: text('name'),
  email: text('email').unique(),
  image: text('image'),
});

export const tracks = sqliteTable('tracks', {
  id: text('id').primaryKey(),
  userId: text('userId'),
  title: text('title').notNull(),
  artist: text('artist').notNull(),
  src: text('src').notNull(),
  duration: integer('duration').notNull(),
});

export const comments = sqliteTable('comments', {
  id: text('id').primaryKey(),
  trackId: text('trackId').notNull(),
  userId: text('userId').notNull(),
  text: text('text').notNull(),
  createdAt: integer('createdAt', { mode: 'timestamp' }).notNull(),
});

export const db = drizzle(process.env.DB as any);
