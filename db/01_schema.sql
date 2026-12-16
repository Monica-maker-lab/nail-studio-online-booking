CREATE TABLE service (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  duration_min INTEGER NOT NULL CHECK (duration_min > 0 AND duration_min % 15 = 0),
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE working_hours (
  weekday INTEGER PRIMARY KEY CHECK (weekday BETWEEN 1 AND 7),
  start_time TIME,
  end_time TIME,
  closed BOOLEAN NOT NULL DEFAULT FALSE,
  CHECK (closed OR (start_time IS NOT NULL AND end_time IS NOT NULL AND start_time < end_time))
);

CREATE TABLE blocked_period (
  id SERIAL PRIMARY KEY,
  start_ts TIMESTAMPTZ NOT NULL,
  end_ts TIMESTAMPTZ NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  CHECK (start_ts < end_ts)
);

CREATE TABLE account (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE CHECK (email = lower(trim(email))),
  password_hash TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT NOT NULL
);

CREATE TABLE reward (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL CHECK (email = lower(trim(email))),
  milestone INTEGER NOT NULL CHECK (milestone > 0 AND milestone % 5 = 0),
  type TEXT NOT NULL CHECK (type IN ('RABATT_10', 'GRATIS')),
  status TEXT NOT NULL DEFAULT 'verfuegbar' CHECK (status IN ('verfuegbar', 'eingeloest')),
  UNIQUE (email, milestone)
);

CREATE TABLE booking (
  id SERIAL PRIMARY KEY,
  code CHAR(6) NOT NULL UNIQUE,
  service_id INTEGER NOT NULL REFERENCES service(id),
  start_ts TIMESTAMPTZ NOT NULL,
  end_ts TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'gebucht'
    CHECK (status IN ('gebucht', 'storniert', 'abgeschlossen_bezahlt', 'nicht_erschienen')),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL CHECK (email = lower(trim(email))),
  phone TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  account_id INTEGER REFERENCES account(id),
  reward_id INTEGER REFERENCES reward(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (start_ts < end_ts),
  CONSTRAINT keine_ueberschneidung
    EXCLUDE USING gist (tstzrange(start_ts, end_ts) WITH &&)
    WHERE (status IN ('gebucht', 'abgeschlossen_bezahlt'))
);