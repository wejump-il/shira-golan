-- Security hardening. Run after 20261203_02_instagram.sql. Non-destructive: no table or row is removed.

-- Editors are matched on the confirmed email of the signed-in user (auth.users), not on a JWT claim,
-- so an unconfirmed sign-up with an editor's address gets nothing.
create or replace function public.is_editor() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u join public.editors e on lower(e.email) = lower(u.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null)
$$;
revoke all on function public.is_editor() from public;
grant execute on function public.is_editor() to anon, authenticated, service_role;

-- photos: the bucket stays public (photo URLs keep working), but only editors may list it.
-- Listing used to be open to anyone and showed photos of hidden projects and Instagram drafts.
drop policy if exists "photos read" on storage.objects;
drop policy if exists "photos editors read" on storage.objects;
create policy "photos editors read" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and public.is_editor());

-- images only, up to 15 MB (the admin uploads JPEG ≤2000px; Instagram and the bot send JPEG)
update storage.buckets
set file_size_limit = 15728640, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'photos';
