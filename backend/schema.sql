CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  mobile        VARCHAR(20) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMP DEFAULT NOW()
);

CREATE TABLE rides (
  id              SERIAL PRIMARY KEY,
  requester_id    INT REFERENCES users(id),
  driver_id       INT REFERENCES users(id),
  pickup_address  TEXT NOT NULL,
  drop_address    TEXT NOT NULL,
  status          VARCHAR(20) NOT NULL, -- open, accepted, completed, expired
  created_at      TIMESTAMP DEFAULT NOW(),
  accepted_at     TIMESTAMP,
  completed_at    TIMESTAMP
);
