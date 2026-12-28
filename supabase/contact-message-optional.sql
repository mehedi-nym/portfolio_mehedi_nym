-- Run this once if contact_messages.message currently has a NOT NULL constraint.
alter table public.contact_messages
alter column message drop not null;
