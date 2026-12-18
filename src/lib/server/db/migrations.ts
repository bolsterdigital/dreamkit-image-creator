// Migrations in order. They are part of the code, so the server bundle and the
// seed script carry the same list. Never change one that has run on staging.
import { sql, type Kysely } from 'kysely';
import type { Migration } from 'kysely/migration';

export const migrations: Record<string, Migration> = {
  '001_brand_catalogue': {
    async up(db: Kysely<any>) {
      await sql`
        CREATE TABLE brand_profiles (
          id text PRIMARY KEY CHECK (id ~ '^[a-z0-9]+([-_][a-z0-9]+)*$' AND length(id) <= 80),
          project_key text NOT NULL,
          position integer NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now(),
          archived_at timestamptz
        );
        CREATE INDEX brand_profiles_project ON brand_profiles (project_key, position);

        CREATE TABLE brand_profile_drafts (
          profile_id text PRIMARY KEY REFERENCES brand_profiles (id),
          content jsonb NOT NULL,
          version integer NOT NULL CHECK (version > 0),
          updated_by text NOT NULL,
          updated_at timestamptz NOT NULL DEFAULT now()
        );

        CREATE TABLE brand_profile_revisions (
          profile_id text NOT NULL REFERENCES brand_profiles (id),
          revision integer NOT NULL CHECK (revision > 0),
          document jsonb NOT NULL,
          published_by text NOT NULL,
          published_by_name text,
          published_at timestamptz NOT NULL DEFAULT now(),
          PRIMARY KEY (profile_id, revision)
        );

        CREATE TABLE brand_fonts (
          id text PRIMARY KEY CHECK (id ~ '^font-[0-9a-f]{16}$'),
          project_key text NOT NULL,
          family text NOT NULL CHECK (length(family) BETWEEN 1 AND 100),
          weight integer NOT NULL CHECK (weight BETWEEN 100 AND 900),
          format text NOT NULL CHECK (format IN ('woff2', 'woff', 'truetype', 'opentype')),
          sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
          bytes bytea NOT NULL,
          license text NOT NULL CHECK (length(license) BETWEEN 1 AND 500),
          uploaded_by text NOT NULL,
          uploaded_by_name text,
          uploaded_at timestamptz NOT NULL DEFAULT now()
        );
        CREATE UNIQUE INDEX brand_fonts_face ON brand_fonts (project_key, lower(family), weight);

        -- A published revision, and a font it may point to, stays as it was.
        CREATE FUNCTION refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN
          RAISE EXCEPTION '% rows never change', TG_TABLE_NAME;
        END
        $$;
        CREATE TRIGGER brand_profile_revisions_unchanging
          BEFORE UPDATE OR DELETE ON brand_profile_revisions
          FOR EACH ROW EXECUTE FUNCTION refuse_change();
        CREATE TRIGGER brand_fonts_unchanging
          BEFORE UPDATE OR DELETE ON brand_fonts
          FOR EACH ROW EXECUTE FUNCTION refuse_change();
      `.execute(db);
    },
  },
  '002_brand_logos': {
    async up(db: Kysely<any>) {
      await sql`
        CREATE TABLE brand_logos (
          id text PRIMARY KEY CHECK (id ~ '^logo-[0-9a-f]{16}$'),
          project_key text NOT NULL,
          sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
          width integer NOT NULL CHECK (width BETWEEN 1 AND 512),
          height integer NOT NULL CHECK (height BETWEEN 1 AND 512),
          bytes bytea NOT NULL CHECK (octet_length(bytes) <= 1048576),
          license text NOT NULL CHECK (length(license) BETWEEN 1 AND 500),
          uploaded_by text NOT NULL,
          uploaded_by_name text,
          uploaded_at timestamptz NOT NULL DEFAULT now()
        );
        CREATE INDEX brand_logos_project ON brand_logos (project_key);
        CREATE TRIGGER brand_logos_unchanging
          BEFORE UPDATE OR DELETE ON brand_logos
          FOR EACH ROW EXECUTE FUNCTION refuse_change();
      `.execute(db);
    },
  },
};
