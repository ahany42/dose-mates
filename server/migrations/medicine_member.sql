-- Who in the family takes a medicine. Run this before deploying the code that uses it.
-- Empty for a pet's medicine, and for older ones that belong to the family's first patient.
alter table dosemates.medicines add column if not exists member_id uuid references dosemates.users (id);
