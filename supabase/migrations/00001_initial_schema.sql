-- =============================================================================
-- Eventflow Ticketing Platform — Initial Schema
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

-- profiles (1-to-1 with auth.users)
CREATE TABLE profiles (
  id                UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role              TEXT        NOT NULL DEFAULT 'user'
                                CHECK (role IN ('user', 'organizer', 'admin')),
  full_name         TEXT,
  phone             TEXT,
  organizer_status  TEXT        NOT NULL DEFAULT 'none'
                                CHECK (organizer_status IN ('none', 'pending', 'approved', 'rejected')),
  org_name          TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- events
CREATE TABLE events (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id  UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  slug          TEXT        UNIQUE NOT NULL,
  title         TEXT        NOT NULL,
  description   TEXT,
  cover_url     TEXT,
  location      TEXT,
  starts_at     TIMESTAMPTZ NOT NULL,
  ends_at       TIMESTAMPTZ NOT NULL,
  is_public     BOOLEAN     NOT NULL DEFAULT false,
  status        TEXT        NOT NULL DEFAULT 'draft'
                            CHECK (status IN ('draft', 'published', 'cancelled')),
  category      TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_events_slug          ON events (slug);
CREATE INDEX idx_events_organizer_id  ON events (organizer_id);
CREATE INDEX idx_events_public_status ON events (is_public, status);

-- ticket_types
CREATE TABLE ticket_types (
  id              UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id        UUID    NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  name            TEXT    NOT NULL,
  description     TEXT,
  price_xof       INTEGER NOT NULL DEFAULT 0,
  quantity_total  INTEGER,          -- NULL = unlimited
  quantity_sold   INTEGER NOT NULL DEFAULT 0,
  position        INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- orders
CREATE TABLE orders (
  id                  UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID    REFERENCES profiles(id) ON DELETE SET NULL,  -- nullable for guests
  event_id            UUID    NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  customer_name       TEXT    NOT NULL,
  customer_email      TEXT    NOT NULL,
  customer_phone      TEXT    NOT NULL,
  total_xof           INTEGER NOT NULL DEFAULT 0,
  status              TEXT    NOT NULL DEFAULT 'pending'
                              CHECK (status IN ('pending', 'paid', 'failed', 'cancelled')),
  feexpay_reference   TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- order_items
CREATE TABLE order_items (
  id               UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id         UUID    NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  ticket_type_id   UUID    NOT NULL REFERENCES ticket_types(id) ON DELETE CASCADE,
  quantity         INTEGER NOT NULL DEFAULT 1,
  unit_price_xof   INTEGER NOT NULL DEFAULT 0
);

-- tickets
CREATE TABLE tickets (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id         UUID        NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  ticket_type_id   UUID        NOT NULL REFERENCES ticket_types(id) ON DELETE CASCADE,
  event_id         UUID        NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  code             VARCHAR(8)  UNIQUE NOT NULL,
  status           TEXT        NOT NULL DEFAULT 'valid'
                               CHECK (status IN ('valid', 'used', 'cancelled')),
  checked_in_at    TIMESTAMPTZ,
  checked_in_by    UUID        REFERENCES profiles(id),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tickets_code     ON tickets (code);
CREATE INDEX idx_tickets_event_id ON tickets (event_id);
CREATE INDEX idx_tickets_order_id ON tickets (order_id);

-- scan_logs
CREATE TABLE scan_logs (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id   UUID        NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  scanned_by  UUID        NOT NULL REFERENCES profiles(id),
  result      TEXT        NOT NULL CHECK (result IN ('ok', 'already_used', 'invalid')),
  scanned_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Functions
-- ---------------------------------------------------------------------------

-- Generates a unique 8-character alphanumeric ticket code.
-- Uses an unambiguous alphabet (excludes 0/O, 1/I/L) and retries on collision.
CREATE OR REPLACE FUNCTION generate_ticket_code()
RETURNS VARCHAR(8)
LANGUAGE plpgsql
AS $$
DECLARE
  alphabet  TEXT    := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code      VARCHAR(8);
  attempts  INTEGER := 0;
BEGIN
  LOOP
    -- Build 8-char code by sampling random positions in the alphabet
    SELECT string_agg(
      substr(alphabet, (floor(random() * length(alphabet)) + 1)::INTEGER, 1),
      ''
    )
    INTO code
    FROM generate_series(1, 8);

    -- Return immediately if no collision
    EXIT WHEN NOT EXISTS (SELECT 1 FROM tickets WHERE tickets.code = code);

    attempts := attempts + 1;
    IF attempts >= 100 THEN
      RAISE EXCEPTION 'generate_ticket_code: exceeded maximum retry attempts';
    END IF;
  END LOOP;

  RETURN code;
END;
$$;

-- Auto-creates a profile row whenever a new auth user is registered.
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'full_name'
  );
  RETURN NEW;
END;
$$;

-- Generic updated_at maintenance trigger function.
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Public RPC for ticket verification.
-- SECURITY DEFINER so the caller does not need direct table access.
-- Returns NULL when the code does not exist.
CREATE OR REPLACE FUNCTION verify_ticket(ticket_code TEXT)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'ticket_status',     t.status,
    'event_title',       e.title,
    'event_date',        e.starts_at,
    'ticket_type_name',  tt.name,
    'checked_in_at',     t.checked_in_at
  )
  INTO result
  FROM tickets        t
  JOIN events         e  ON e.id  = t.event_id
  JOIN ticket_types   tt ON tt.id = t.ticket_type_id
  WHERE t.code = ticket_code;

  RETURN result;  -- NULL when not found
END;
$$;

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

ALTER TABLE profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE events      ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders      ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets     ENABLE ROW LEVEL SECURITY;
ALTER TABLE scan_logs   ENABLE ROW LEVEL SECURITY;

-- ── profiles ────────────────────────────────────────────────────────────────

CREATE POLICY "profiles: select own or admin"
  ON profiles FOR SELECT
  USING (
    auth.uid() = id
    OR EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "profiles: update own"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- INSERT is handled exclusively by the handle_new_user() trigger (service role).
-- No INSERT policy is granted to regular authenticated users.

-- ── events ──────────────────────────────────────────────────────────────────

CREATE POLICY "events: select published or own or admin"
  ON events FOR SELECT
  USING (
    (is_public = true AND status = 'published')
    OR organizer_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "events: insert for organizer"
  ON events FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'organizer'
    )
  );

CREATE POLICY "events: update own or admin"
  ON events FOR UPDATE
  USING (
    organizer_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "events: delete own or admin"
  ON events FOR DELETE
  USING (
    organizer_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ── ticket_types ─────────────────────────────────────────────────────────────

CREATE POLICY "ticket_types: select if event visible"
  ON ticket_types FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM events e
      WHERE e.id = ticket_types.event_id
        AND (
          (e.is_public = true AND e.status = 'published')
          OR e.organizer_id = auth.uid()
          OR EXISTS (
            SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
          )
        )
    )
  );

CREATE POLICY "ticket_types: insert by event owner or admin"
  ON ticket_types FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM events e
      WHERE e.id = ticket_types.event_id
        AND (
          e.organizer_id = auth.uid()
          OR EXISTS (
            SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
          )
        )
    )
  );

CREATE POLICY "ticket_types: update by event owner or admin"
  ON ticket_types FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM events e
      WHERE e.id = ticket_types.event_id
        AND (
          e.organizer_id = auth.uid()
          OR EXISTS (
            SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
          )
        )
    )
  );

CREATE POLICY "ticket_types: delete by event owner or admin"
  ON ticket_types FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM events e
      WHERE e.id = ticket_types.event_id
        AND (
          e.organizer_id = auth.uid()
          OR EXISTS (
            SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
          )
        )
    )
  );

-- ── orders ───────────────────────────────────────────────────────────────────

CREATE POLICY "orders: select own or organizer or admin"
  ON orders FOR SELECT
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM events e
      WHERE e.id = orders.event_id AND e.organizer_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "orders: insert authenticated"
  ON orders FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "orders: update own or admin"
  ON orders FOR UPDATE
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ── order_items ───────────────────────────────────────────────────────────────

CREATE POLICY "order_items: select same as parent order"
  ON order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_items.order_id
        AND (
          o.user_id = auth.uid()
          OR EXISTS (
            SELECT 1 FROM events e
            WHERE e.id = o.event_id AND e.organizer_id = auth.uid()
          )
          OR EXISTS (
            SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
          )
        )
    )
  );

CREATE POLICY "order_items: insert authenticated"
  ON order_items FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- ── tickets ───────────────────────────────────────────────────────────────────

CREATE POLICY "tickets: select by order owner or organizer or admin"
  ON tickets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = tickets.order_id AND o.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM events e
      WHERE e.id = tickets.event_id AND e.organizer_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- INSERT is restricted to service role only (webhook handler bypasses RLS).
-- No INSERT policy → authenticated JWT cannot insert tickets directly.

CREATE POLICY "tickets: update by event organizer or admin (check-in)"
  ON tickets FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM events e
      WHERE e.id = tickets.event_id AND e.organizer_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ── scan_logs ─────────────────────────────────────────────────────────────────

CREATE POLICY "scan_logs: select by event organizer or admin"
  ON scan_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tickets t
      JOIN events e ON e.id = t.event_id
      WHERE t.id = scan_logs.ticket_id AND e.organizer_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "scan_logs: insert by event organizer or admin"
  ON scan_logs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tickets t
      JOIN events e ON e.id = t.event_id
      WHERE t.id = scan_logs.ticket_id AND e.organizer_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ---------------------------------------------------------------------------
-- Storage
-- ---------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public)
VALUES ('event-covers', 'event-covers', true)
ON CONFLICT (id) DO NOTHING;

-- Authenticated organizers may upload to their own folder: {organizer_id}/*
CREATE POLICY "event-covers: organizer upload"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'event-covers'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
    AND EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'organizer'
    )
  );

-- Anyone may read from the public bucket (mirrors bucket-level public flag).
CREATE POLICY "event-covers: public read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'event-covers');
