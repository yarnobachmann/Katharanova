import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

const initialContactChoices = 'Weet ik nog niet\nTransheling\nOpstelling\nInnerlijke werk\nWorkshop\nKennismakingsgesprek'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "contact_page" ADD COLUMN "contact_reason_choices" varchar;
    ALTER TABLE "_contact_page_v" ADD COLUMN "version_contact_reason_choices" varchar;

    CREATE TYPE "public"."enum_location_page_status" AS ENUM ('draft', 'published');
    CREATE TYPE "public"."enum__location_page_v_version_status" AS ENUM ('draft', 'published');

    ALTER TABLE "location_page"
      ADD COLUMN "_status" "enum_location_page_status" DEFAULT 'published';
    ALTER TABLE "location_page" ALTER COLUMN "_status" SET DEFAULT 'draft';

    CREATE TABLE "_location_page_v" (
      "id" serial PRIMARY KEY,
      "version_hero_eyebrow" varchar,
      "version_hero_title" varchar,
      "version_hero_intro" varchar,
      "version_hero_image_id" integer REFERENCES "media"("id") ON DELETE SET NULL,
      "version_intro_title" varchar,
      "version_intro" jsonb,
      "version_cta_title" varchar,
      "version_cta_text" varchar,
      "version_cta_primary_label" varchar,
      "version_cta_primary_href" varchar,
      "version_cta_secondary_label" varchar,
      "version_cta_secondary_href" varchar,
      "version__status" "enum__location_page_v_version_status" DEFAULT 'draft',
      "version_updated_at" timestamp(3) with time zone,
      "version_created_at" timestamp(3) with time zone,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "latest" boolean,
      "autosave" boolean
    );

    CREATE TABLE "_location_page_v_version_carousel_items" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL REFERENCES "_location_page_v"("id") ON DELETE CASCADE,
      "id" serial PRIMARY KEY,
      "image_id" integer REFERENCES "media"("id") ON DELETE SET NULL,
      "caption" varchar,
      "order" numeric DEFAULT 0,
      "_uuid" varchar
    );

    CREATE TABLE "_location_page_v_version_text_blocks" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL REFERENCES "_location_page_v"("id") ON DELETE CASCADE,
      "id" serial PRIMARY KEY,
      "title" varchar,
      "text" varchar,
      "order" numeric DEFAULT 0,
      "_uuid" varchar
    );

    CREATE INDEX "location_page__status_idx" ON "location_page" ("_status");
    CREATE INDEX "_location_page_v_version_hero_version_hero_image_idx" ON "_location_page_v" ("version_hero_image_id");
    CREATE INDEX "_location_page_v_version_version__status_idx" ON "_location_page_v" ("version__status");
    CREATE INDEX "_location_page_v_created_at_idx" ON "_location_page_v" ("created_at");
    CREATE INDEX "_location_page_v_updated_at_idx" ON "_location_page_v" ("updated_at");
    CREATE INDEX "_location_page_v_latest_idx" ON "_location_page_v" ("latest");
    CREATE INDEX "_location_page_v_autosave_idx" ON "_location_page_v" ("autosave");
    CREATE INDEX "_location_page_v_version_carousel_items_order_idx" ON "_location_page_v_version_carousel_items" ("_order");
    CREATE INDEX "_location_page_v_version_carousel_items_parent_id_idx" ON "_location_page_v_version_carousel_items" ("_parent_id");
    CREATE INDEX "_location_page_v_version_carousel_items_image_idx" ON "_location_page_v_version_carousel_items" ("image_id");
    CREATE INDEX "_location_page_v_version_text_blocks_order_idx" ON "_location_page_v_version_text_blocks" ("_order");
    CREATE INDEX "_location_page_v_version_text_blocks_parent_id_idx" ON "_location_page_v_version_text_blocks" ("_parent_id");

    -- Keep the existing global as the initial published version, including its array row IDs.
    WITH "published_location" AS (
      SELECT * FROM "location_page" ORDER BY "id" LIMIT 1
    ), "initial_version" AS (
      INSERT INTO "_location_page_v" (
        "version_hero_eyebrow", "version_hero_title", "version_hero_intro", "version_hero_image_id",
        "version_intro_title", "version_intro", "version_cta_title", "version_cta_text",
        "version_cta_primary_label", "version_cta_primary_href", "version_cta_secondary_label",
        "version_cta_secondary_href", "version__status", "version_updated_at", "version_created_at",
        "latest", "autosave"
      )
      SELECT "hero_eyebrow", "hero_title", "hero_intro", "hero_image_id",
        "intro_title", "intro", "cta_title", "cta_text", "cta_primary_label", "cta_primary_href",
        "cta_secondary_label", "cta_secondary_href", 'published', "updated_at", "created_at", true, false
      FROM "published_location"
      RETURNING "id"
    ), "initial_carousel" AS (
      INSERT INTO "_location_page_v_version_carousel_items" ("_order", "_parent_id", "image_id", "caption", "order", "_uuid")
      SELECT items."_order", version."id", items."image_id", items."caption", items."order", items."id"
      FROM "location_page_carousel_items" items
      JOIN "published_location" page ON page."id" = items."_parent_id"
      CROSS JOIN "initial_version" version
    )
    INSERT INTO "_location_page_v_version_text_blocks" ("_order", "_parent_id", "title", "text", "order", "_uuid")
    SELECT blocks."_order", version."id", blocks."title", blocks."text", blocks."order", blocks."id"
    FROM "location_page_text_blocks" blocks
    JOIN "published_location" page ON page."id" = blocks."_parent_id"
    CROSS JOIN "initial_version" version;
  `)

  await db.execute(sql`UPDATE "contact_page" SET "contact_reason_choices" = ${initialContactChoices}`)
  await db.execute(sql`UPDATE "_contact_page_v" SET "version_contact_reason_choices" = ${initialContactChoices}`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE "_location_page_v_version_text_blocks", "_location_page_v_version_carousel_items", "_location_page_v";
    ALTER TABLE "location_page" DROP COLUMN "_status";
    DROP TYPE "public"."enum__location_page_v_version_status", "public"."enum_location_page_status";
    ALTER TABLE "_contact_page_v" DROP COLUMN "version_contact_reason_choices";
    ALTER TABLE "contact_page" DROP COLUMN "contact_reason_choices";
  `)
}
