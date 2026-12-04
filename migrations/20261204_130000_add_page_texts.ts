import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Only adds one empty column per page, for fixed words such as button labels.
const pages = [
  'homepage',
  'gallery_page',
  'location_page',
  'about_page',
  'workshops_page',
  'blog_page',
  'tarieven_page',
  'contact_page',
  'terms_page',
  'privacy_page',
  'treatments',
  'workshops'
]

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const table of pages) {
    await db.execute(sql.raw(`
      ALTER TABLE IF EXISTS "${table}" ADD COLUMN IF NOT EXISTS "texts" jsonb;
      ALTER TABLE IF EXISTS "_${table}_v" ADD COLUMN IF NOT EXISTS "version_texts" jsonb;
    `))
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const table of pages) {
    await db.execute(sql.raw(`
      ALTER TABLE IF EXISTS "${table}" DROP COLUMN IF EXISTS "texts";
      ALTER TABLE IF EXISTS "_${table}_v" DROP COLUMN IF EXISTS "version_texts";
    `))
  }
}
