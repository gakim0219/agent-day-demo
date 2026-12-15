BEGIN;

CREATE TABLE IF NOT EXISTS energy_saving_tasks (
  batch_id integer PRIMARY KEY REFERENCES production_batches (id),
  content text NOT NULL CHECK (content ~ '[^[:space:]]')
);

REVOKE ALL ON TABLE energy_saving_tasks FROM app_readonly;

COMMIT;
