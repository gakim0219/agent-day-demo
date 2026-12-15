BEGIN;

CREATE TABLE IF NOT EXISTS equipment_inspection_tickets (
  batch_id integer PRIMARY KEY REFERENCES production_batches (id),
  content text NOT NULL CHECK (content ~ '[^[:space:]]')
);

REVOKE ALL ON TABLE equipment_inspection_tickets FROM app_readonly;

COMMIT;
