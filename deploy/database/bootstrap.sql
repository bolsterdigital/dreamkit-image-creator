-- Run once as the administrator of a dedicated, new Postgres cluster, connected
-- to image_creator. Supply the two passwords through the psql environment.
\set ON_ERROR_STOP on
\getenv owner_password IMAGE_CREATOR_DB_OWNER_PASSWORD
\getenv runtime_password IMAGE_CREATOR_DB_RUNTIME_PASSWORD
SELECT length(:'owner_password') > 0 AND length(:'runtime_password') > 0
  AND :'owner_password' <> :'runtime_password' AS distinct_passwords \gset
\if :distinct_passwords
\else
  \echo Supply two distinct non-empty database passwords.
  SELECT 1 / 0;
\endif
BEGIN;
DO $$
BEGIN
  IF current_database() <> 'image_creator' OR EXISTS (
    SELECT FROM pg_database WHERE datname NOT IN ('image_creator', 'postgres', 'template0', 'template1')
  ) OR EXISTS (SELECT FROM pg_class WHERE relnamespace = 'public'::regnamespace) THEN
    RAISE EXCEPTION 'Bootstrap requires a dedicated, empty image_creator database';
  END IF;
END $$;
CREATE ROLE image_creator_owner LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS
  PASSWORD :'owner_password';
CREATE ROLE image_creator_runtime LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS
  PASSWORD :'runtime_password';
\unset owner_password
\unset runtime_password
ALTER DATABASE image_creator OWNER TO image_creator_owner;
REVOKE ALL ON DATABASE image_creator, postgres, template0, template1 FROM PUBLIC;
GRANT CONNECT ON DATABASE image_creator TO image_creator_runtime;
ALTER SCHEMA public OWNER TO image_creator_owner;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO image_creator_runtime;
-- New tables have no runtime rights until the migration explicitly grants them.
ALTER DEFAULT PRIVILEGES FOR ROLE image_creator_owner REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
COMMIT;
