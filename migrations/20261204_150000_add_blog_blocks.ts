import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Only adds two empty columns to the blog articles. Existing content is not touched.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(`
    ALTER TABLE IF EXISTS "blog_posts" ADD COLUMN IF NOT EXISTS "layout" jsonb;
    ALTER TABLE IF EXISTS "_blog_posts_v" ADD COLUMN IF NOT EXISTS "version_layout" jsonb;
    ALTER TABLE IF EXISTS "blog_posts" ADD COLUMN IF NOT EXISTS "texts" jsonb;
    ALTER TABLE IF EXISTS "_blog_posts_v" ADD COLUMN IF NOT EXISTS "version_texts" jsonb;
  `))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(`
    ALTER TABLE IF EXISTS "blog_posts" DROP COLUMN IF EXISTS "layout";
    ALTER TABLE IF EXISTS "_blog_posts_v" DROP COLUMN IF EXISTS "version_layout";
    ALTER TABLE IF EXISTS "blog_posts" DROP COLUMN IF EXISTS "texts";
    ALTER TABLE IF EXISTS "_blog_posts_v" DROP COLUMN IF EXISTS "version_texts";
  `))
}
