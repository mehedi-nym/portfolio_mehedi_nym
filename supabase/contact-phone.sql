-- Run this once in Supabase SQL Editor.
alter table public.contact_messages
add column if not exists phone text;
