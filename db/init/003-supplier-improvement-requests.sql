BEGIN;

CREATE TABLE IF NOT EXISTS supplier_improvement_requests (
  batch_id integer PRIMARY KEY REFERENCES production_batches (id),
  content text NOT NULL CHECK (content ~ '[^[:space:]]')
);

REVOKE ALL ON TABLE supplier_improvement_requests FROM app_readonly;

COMMIT;
