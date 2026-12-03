-- Guest photo and video uploads (app/fotos). Run in the Supabase SQL editor; safe to re-run.
-- No table: the gallery lists the bucket. Moderate by deleting files in the dashboard.
-- 1048576000 = 1000 MB. Needs the Pro plan, with the global limit (Storage settings) at least as high.
-- Keep in sync with MAX_VIDEO in components/PhotoUpload.tsx.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wedding-photos', 'wedding-photos', true, 1048576000,
        array['image/jpeg', 'video/mp4', 'video/quicktime', 'video/webm'])
on conflict (id) do update
  set file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "anon can upload wedding photos" on storage.objects;
create policy "anon can upload wedding photos"
  on storage.objects for insert to anon
  with check (bucket_id = 'wedding-photos' and (storage.foldername(name))[1] in ('full', 'thumb'));

drop policy if exists "anon can list wedding photos" on storage.objects;
create policy "anon can list wedding photos"
  on storage.objects for select to anon
  using (bucket_id = 'wedding-photos');
