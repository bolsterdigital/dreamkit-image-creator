-- Run once as the administrator of a dedicated, new Postgres cluster, connected
-- to image_creator. Supply the two passwords through the psql environment.
\set ON_ERROR_STOP on
\set ECHO none
\set VERBOSITY terse
-- Disable query text logging for this connection before interpolating secrets.
-- Set transaction sampling before BEGIN so the bootstrap is never sampled.
SET log_transaction_sample_rate = 0;
SET log_statement = 'none';
SET log_min_duration_statement = -1;
SET log_min_duration_sample = -1;
SET log_min_error_statement = 'panic';
SET log_error_verbosity = 'terse';
SET debug_print_parse = off;
SET debug_print_rewritten = off;
SET debug_print_plan = off;
\set owner_password ''
\set runtime_password ''
\getenv owner_password IMAGE_CREATOR_DB_OWNER_PASSWORD
\getenv runtime_password IMAGE_CREATOR_DB_RUNTIME_PASSWORD
SELECT length(:'owner_password') > 0 AND length(:'runtime_password') > 0
  AND :'owner_password' <> :'runtime_password' AS distinct_passwords \gset
\if :distinct_passwords
\else
  DO $$ BEGIN RAISE EXCEPTION 'Supply two distinct non-empty database passwords'; END $$;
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
