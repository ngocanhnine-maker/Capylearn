-- Chạy file này nếu đã chạy schema.sql bản cũ (thiếu phần cấp quyền)
grant usage on schema public to anon, authenticated;
grant select on public.library_sets to anon, authenticated;
grant select, insert, update, delete on public.user_data to authenticated;
