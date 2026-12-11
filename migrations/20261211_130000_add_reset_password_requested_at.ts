import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Payload 3.90 and later keep the time of the last "forgot password" request. Only adds one empty column.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw('ALTER TABLE IF EXISTS "users" ADD COLUMN IF NOT EXISTS "reset_password_requested_at" timestamp(3) with time zone;'))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw('ALTER TABLE IF EXISTS "users" DROP COLUMN IF EXISTS "reset_password_requested_at";'))
}
