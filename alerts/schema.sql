CREATE TABLE IF NOT EXISTS subscriber (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 email text UNIQUE NOT NULL,
 stop text NOT NULL UNIQUE,
 verified timestamptz,
 created timestamptz DEFAULT now(),
 blocked boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS rule (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner uuid REFERENCES subscriber ON DELETE CASCADE NOT NULL,
 company text NOT NULL, description text NOT NULL,
 active boolean NOT NULL DEFAULT true,
 CHECK (length(trim(company)||trim(description))>0)
);
CREATE UNIQUE INDEX IF NOT EXISTS one_rule ON rule(owner,lower(company),lower(description));
CREATE TABLE IF NOT EXISTS token (
 hash text PRIMARY KEY, owner uuid REFERENCES subscriber ON DELETE CASCADE NOT NULL,
 purpose text NOT NULL, payload jsonb, expires timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS report (
 id text PRIMARY KEY, details jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS mail (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner uuid REFERENCES subscriber ON DELETE CASCADE NOT NULL,
 kind text NOT NULL, payload jsonb, created timestamptz DEFAULT now(),
 state text NOT NULL DEFAULT 'queued', attempts int DEFAULT 0, due timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ready ON mail(state,due);
CREATE TABLE IF NOT EXISTS receipt (
 owner uuid REFERENCES subscriber ON DELETE CASCADE NOT NULL,
 report_id text REFERENCES report NOT NULL, batch uuid NOT NULL,
 PRIMARY KEY(owner,report_id)
);
CREATE TABLE IF NOT EXISTS publication (
 revision text PRIMARY KEY, imported timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS throttle (
 key text PRIMARY KEY, until_at timestamptz NOT NULL
);
