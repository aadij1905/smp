import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`service_areas_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`service_areas\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`service_areas_items_order_idx\` ON \`service_areas_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`service_areas_items_parent_id_idx\` ON \`service_areas_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`service_areas\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`slug\` text NOT NULL,
  	\`order\` numeric DEFAULT 0,
  	\`icon\` text DEFAULT 'registration',
  	\`short\` text,
  	\`image_id\` integer,
  	\`intro\` text,
  	\`note\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`service_areas_slug_idx\` ON \`service_areas\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`service_areas_image_idx\` ON \`service_areas\` (\`image_id\`);`)
  await db.run(sql`CREATE INDEX \`service_areas_updated_at_idx\` ON \`service_areas\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`service_areas_created_at_idx\` ON \`service_areas\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`faqs\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`question\` text NOT NULL,
  	\`answer\` text NOT NULL,
  	\`order\` numeric DEFAULT 0,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`faqs_updated_at_idx\` ON \`faqs\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`faqs_created_at_idx\` ON \`faqs\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`pages\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`slug\` text NOT NULL,
  	\`updated\` text,
  	\`body\` text NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`pages_slug_idx\` ON \`pages\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`pages_updated_at_idx\` ON \`pages\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`pages_created_at_idx\` ON \`pages\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`settings_presence\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`region\` text NOT NULL,
  	\`states\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`settings\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`settings_presence_order_idx\` ON \`settings_presence\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`settings_presence_parent_id_idx\` ON \`settings_presence\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`homepage_highlights\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`icon\` text DEFAULT 'registration',
  	\`title\` text NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`homepage\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`homepage_highlights_order_idx\` ON \`homepage_highlights\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`homepage_highlights_parent_id_idx\` ON \`homepage_highlights\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`homepage_why_points\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`homepage\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`homepage_why_points_order_idx\` ON \`homepage_why_points\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`homepage_why_points_parent_id_idx\` ON \`homepage_why_points\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`homepage_challenges\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`homepage\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`homepage_challenges_order_idx\` ON \`homepage_challenges\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`homepage_challenges_parent_id_idx\` ON \`homepage_challenges\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`homepage_solutions\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`homepage\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`homepage_solutions_order_idx\` ON \`homepage_solutions\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`homepage_solutions_parent_id_idx\` ON \`homepage_solutions\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`about_intro_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`about\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`about_intro_paragraphs_order_idx\` ON \`about_intro_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`about_intro_paragraphs_parent_id_idx\` ON \`about_intro_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`about_what_we_do_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`about\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`about_what_we_do_paragraphs_order_idx\` ON \`about_what_we_do_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`about_what_we_do_paragraphs_parent_id_idx\` ON \`about_what_we_do_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`about_approach\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`about\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`about_approach_order_idx\` ON \`about_approach\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`about_approach_parent_id_idx\` ON \`about_approach\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`about_network_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`about\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`about_network_paragraphs_order_idx\` ON \`about_network_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`about_network_paragraphs_parent_id_idx\` ON \`about_network_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`about_commitment_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`about\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`about_commitment_paragraphs_order_idx\` ON \`about_commitment_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`about_commitment_paragraphs_parent_id_idx\` ON \`about_commitment_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`about_technology_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`about\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`about_technology_paragraphs_order_idx\` ON \`about_technology_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`about_technology_paragraphs_parent_id_idx\` ON \`about_technology_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`about\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`hero_title\` text,
  	\`intro_lead\` text,
  	\`what_we_do_title\` text,
  	\`approach_title\` text,
  	\`mission\` text,
  	\`vision\` text,
  	\`network_title\` text,
  	\`commitment_title\` text,
  	\`commitment_goal\` text,
  	\`technology_title\` text,
  	\`leadership_title\` text,
  	\`presence_title\` text,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`service_areas_id\` integer REFERENCES service_areas(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`faqs_id\` integer REFERENCES faqs(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`pages_id\` integer REFERENCES pages(id);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_service_areas_id_idx\` ON \`payload_locked_documents_rels\` (\`service_areas_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_faqs_id_idx\` ON \`payload_locked_documents_rels\` (\`faqs_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_pages_id_idx\` ON \`payload_locked_documents_rels\` (\`pages_id\`);`)
  await db.run(sql`ALTER TABLE \`homepage\` ADD \`headline_start\` text;`)
  await db.run(sql`ALTER TABLE \`homepage\` ADD \`headline_emphasis\` text;`)
  await db.run(sql`ALTER TABLE \`homepage\` ADD \`headline_end\` text;`)
  await db.run(sql`ALTER TABLE \`homepage\` ADD \`lead\` text;`)
  await db.run(sql`ALTER TABLE \`homepage\` ADD \`why_title\` text;`)
  await db.run(sql`ALTER TABLE \`homepage\` ADD \`why_text\` text;`)
  await db.run(sql`ALTER TABLE \`homepage\` ADD \`services_title\` text;`)
  await db.run(sql`ALTER TABLE \`homepage\` ADD \`services_lead\` text;`)
  await db.run(sql`ALTER TABLE \`homepage\` ADD \`challenges_title\` text;`)
  await db.run(sql`ALTER TABLE \`homepage\` ADD \`challenges_lead\` text;`)
  await db.run(sql`ALTER TABLE \`homepage\` ADD \`presence_title\` text;`)
  await db.run(sql`ALTER TABLE \`homepage\` ADD \`presence_text\` text;`)
  await db.run(sql`ALTER TABLE \`homepage\` ADD \`cta_title\` text;`)
  await db.run(sql`ALTER TABLE \`homepage\` ADD \`cta_text\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`service_areas_items\`;`)
  await db.run(sql`DROP TABLE \`service_areas\`;`)
  await db.run(sql`DROP TABLE \`faqs\`;`)
  await db.run(sql`DROP TABLE \`pages\`;`)
  await db.run(sql`DROP TABLE \`settings_presence\`;`)
  await db.run(sql`DROP TABLE \`homepage_highlights\`;`)
  await db.run(sql`DROP TABLE \`homepage_why_points\`;`)
  await db.run(sql`DROP TABLE \`homepage_challenges\`;`)
  await db.run(sql`DROP TABLE \`homepage_solutions\`;`)
  await db.run(sql`DROP TABLE \`about_intro_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`about_what_we_do_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`about_approach\`;`)
  await db.run(sql`DROP TABLE \`about_network_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`about_commitment_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`about_technology_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`about\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`services_id\` integer,
  	\`team_id\` integer,
  	\`testimonials_id\` integer,
  	\`insights_id\` integer,
  	\`library_entries_id\` integer,
  	\`regulatory_updates_id\` integer,
  	\`downloads_id\` integer,
  	\`enquiries_id\` integer,
  	\`vendors_id\` integer,
  	\`engagements_id\` integer,
  	\`verifications_id\` integer,
  	\`media_id\` integer,
  	\`users_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`services_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`team_id\`) REFERENCES \`team\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`testimonials_id\`) REFERENCES \`testimonials\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`insights_id\`) REFERENCES \`insights\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`library_entries_id\`) REFERENCES \`library_entries\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`regulatory_updates_id\`) REFERENCES \`regulatory_updates\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`downloads_id\`) REFERENCES \`downloads\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`enquiries_id\`) REFERENCES \`enquiries\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`vendors_id\`) REFERENCES \`vendors\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`engagements_id\`) REFERENCES \`engagements\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`verifications_id\`) REFERENCES \`verifications\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_payload_locked_documents_rels\`("id", "order", "parent_id", "path", "services_id", "team_id", "testimonials_id", "insights_id", "library_entries_id", "regulatory_updates_id", "downloads_id", "enquiries_id", "vendors_id", "engagements_id", "verifications_id", "media_id", "users_id") SELECT "id", "order", "parent_id", "path", "services_id", "team_id", "testimonials_id", "insights_id", "library_entries_id", "regulatory_updates_id", "downloads_id", "enquiries_id", "vendors_id", "engagements_id", "verifications_id", "media_id", "users_id" FROM \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`ALTER TABLE \`__new_payload_locked_documents_rels\` RENAME TO \`payload_locked_documents_rels\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_services_id_idx\` ON \`payload_locked_documents_rels\` (\`services_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_team_id_idx\` ON \`payload_locked_documents_rels\` (\`team_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_testimonials_id_idx\` ON \`payload_locked_documents_rels\` (\`testimonials_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_insights_id_idx\` ON \`payload_locked_documents_rels\` (\`insights_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_library_entries_id_idx\` ON \`payload_locked_documents_rels\` (\`library_entries_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_regulatory_updates_id_idx\` ON \`payload_locked_documents_rels\` (\`regulatory_updates_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_downloads_id_idx\` ON \`payload_locked_documents_rels\` (\`downloads_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_enquiries_id_idx\` ON \`payload_locked_documents_rels\` (\`enquiries_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_vendors_id_idx\` ON \`payload_locked_documents_rels\` (\`vendors_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_engagements_id_idx\` ON \`payload_locked_documents_rels\` (\`engagements_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_verifications_id_idx\` ON \`payload_locked_documents_rels\` (\`verifications_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
  await db.run(sql`ALTER TABLE \`homepage\` DROP COLUMN \`headline_start\`;`)
  await db.run(sql`ALTER TABLE \`homepage\` DROP COLUMN \`headline_emphasis\`;`)
  await db.run(sql`ALTER TABLE \`homepage\` DROP COLUMN \`headline_end\`;`)
  await db.run(sql`ALTER TABLE \`homepage\` DROP COLUMN \`lead\`;`)
  await db.run(sql`ALTER TABLE \`homepage\` DROP COLUMN \`why_title\`;`)
  await db.run(sql`ALTER TABLE \`homepage\` DROP COLUMN \`why_text\`;`)
  await db.run(sql`ALTER TABLE \`homepage\` DROP COLUMN \`services_title\`;`)
  await db.run(sql`ALTER TABLE \`homepage\` DROP COLUMN \`services_lead\`;`)
  await db.run(sql`ALTER TABLE \`homepage\` DROP COLUMN \`challenges_title\`;`)
  await db.run(sql`ALTER TABLE \`homepage\` DROP COLUMN \`challenges_lead\`;`)
  await db.run(sql`ALTER TABLE \`homepage\` DROP COLUMN \`presence_title\`;`)
  await db.run(sql`ALTER TABLE \`homepage\` DROP COLUMN \`presence_text\`;`)
  await db.run(sql`ALTER TABLE \`homepage\` DROP COLUMN \`cta_title\`;`)
  await db.run(sql`ALTER TABLE \`homepage\` DROP COLUMN \`cta_text\`;`)
}
