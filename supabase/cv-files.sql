-- Run this once in Supabase SQL Editor.
insert into storage.buckets (id, name, public)
values ('cv-files', 'cv-files', true)
on conflict (id) do update set public = true;
