-- ==========================================================
-- CapyLearn – cơ sở dữ liệu Supabase
-- Chạy file này 1 lần trong Supabase: SQL Editor → New query → Run
-- Sau đó chạy tiếp supabase/seed.sql để có thư viện bộ từ.
-- ==========================================================

-- Dữ liệu riêng của từng người dùng (bộ từ, tiến độ, đã lưu, bài kiểm tra, hồ sơ…)
-- Mỗi dòng = một khóa dữ liệu của web (vd. capylearn_sets_v2), value là chuỗi JSON.
create table if not exists public.user_data (
  user_id    uuid   not null default auth.uid() references auth.users (id) on delete cascade,
  key        text   not null,
  value      text,
  updated_ms bigint not null default 0,
  primary key (user_id, key)
);

alter table public.user_data enable row level security;

drop policy if exists "Users read own data"   on public.user_data;
drop policy if exists "Users insert own data" on public.user_data;
drop policy if exists "Users update own data" on public.user_data;
drop policy if exists "Users delete own data" on public.user_data;

create policy "Users read own data"   on public.user_data for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users insert own data" on public.user_data for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update own data" on public.user_data for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete own data" on public.user_data for delete to authenticated using ((select auth.uid()) = user_id);

-- Thư viện bộ từ chung: ai cũng đọc được, chỉ sửa trong trang quản trị Supabase.
create table if not exists public.library_sets (
  id       text primary key,
  name     text not null,
  category text not null,          -- levels | exams | topics
  icon     text,                   -- vd. assets/set-hsk4.png
  words    integer not null default 0,
  unit     text,                   -- lesson | part | null
  parts    integer not null default 1,
  vocab    jsonb,                  -- [{ "w": "hello", "p": "/həˈləʊ/", "m": "xin chào" }, …]
  sort     integer not null default 0
);

alter table public.library_sets enable row level security;

drop policy if exists "Anyone can read library" on public.library_sets;
create policy "Anyone can read library" on public.library_sets for select to anon, authenticated using (true);

-- Cấp quyền cho web (project mới không tự cấp). RLS ở trên vẫn giới hạn từng dòng.
grant usage on schema public to anon, authenticated;
grant select on public.library_sets to anon, authenticated;
grant select, insert, update, delete on public.user_data to authenticated;
