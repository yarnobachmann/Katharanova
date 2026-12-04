import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Only adds one empty column, for the fixed words in the menu and footer.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw('ALTER TABLE IF EXISTS "navigation" ADD COLUMN IF NOT EXISTS "texts" jsonb;'))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw('ALTER TABLE IF EXISTS "navigation" DROP COLUMN IF EXISTS "texts";'))
}
