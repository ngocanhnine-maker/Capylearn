-- ==========================================================
-- CapyLearn – phần quản trị (admin)
-- Chạy 1 lần trong Supabase: SQL Editor → New query → Run
-- (chạy sau schema.sql; chạy lại nhiều lần cũng được)
--
-- Sau khi chạy, cấp quyền admin đầu tiên (thay email của bạn):
--   update public.profiles set role = 'admin' where email = 'email-cua-ban@gmail.com';
-- Các admin khác cấp ngay trong trang admin.html.
-- ==========================================================

-- ---------- Hồ sơ người dùng: vai trò + khóa tài khoản ----------
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text,
  name       text,
  role       text not null default 'user' check (role in ('user', 'admin')),
  banned     boolean not null default false,
  created_at timestamptz not null default now(),
  last_seen  timestamptz
);
alter table public.profiles enable row level security;

-- Có phải admin không (security definer để dùng được trong chính các policy)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and not banned);
$$;

-- Tài khoản đang dùng có bị khóa không
create or replace function public.not_banned() returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.profiles where id = auth.uid() and banned);
$$;

-- Tự tạo hồ sơ khi có người đăng ký
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name, created_at)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)), new.created_at)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Hồ sơ cho các tài khoản đã có từ trước
insert into public.profiles (id, email, name, created_at)
select id, email, coalesce(raw_user_meta_data ->> 'name', split_part(email, '@', 1)), created_at
from auth.users
on conflict (id) do nothing;

drop policy if exists "Read own profile or admin" on public.profiles;
create policy "Read own profile or admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

grant select on public.profiles to authenticated;

-- Mỗi lần mở web: cập nhật lần hoạt động cuối, trả về vai trò + trạng thái khóa
create or replace function public.touch_profile(p_name text default null) returns json
language plpgsql security definer set search_path = public as $$
declare r public.profiles;
begin
  if auth.uid() is null then return null; end if;
  insert into public.profiles (id, email, name, last_seen)
  select u.id, u.email, coalesce(nullif(p_name, ''), split_part(u.email, '@', 1)), now()
  from auth.users u where u.id = auth.uid()
  on conflict (id) do update
    set last_seen = now(),
        email = excluded.email,
        name = coalesce(nullif(p_name, ''), public.profiles.name)
  returning * into r;
  return json_build_object('role', r.role, 'banned', r.banned);
end $$;

-- Admin: đổi vai trò
create or replace function public.admin_set_role(target uuid, new_role text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  if target = auth.uid() then raise exception 'You can’t change your own role'; end if;
  if new_role not in ('user', 'admin') then raise exception 'Invalid role'; end if;
  update public.profiles set role = new_role where id = target;
end $$;

-- Admin: khóa / mở khóa (chặn cả đăng nhập lẫn đọc ghi dữ liệu)
create or replace function public.admin_set_banned(target uuid, ban boolean) returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  if target = auth.uid() then raise exception 'You can’t lock your own account'; end if;
  update public.profiles set banned = ban where id = target;
  begin
    update auth.users set banned_until = case when ban then 'infinity'::timestamptz else null end where id = target;
  exception when others then null; -- nếu không sửa được auth.users thì vẫn chặn bằng RLS
  end;
end $$;

revoke execute on function public.touch_profile(text), public.admin_set_role(uuid, text), public.admin_set_banned(uuid, boolean) from public, anon;
grant execute on function public.is_admin(), public.not_banned(), public.touch_profile(text), public.admin_set_role(uuid, text), public.admin_set_banned(uuid, boolean) to authenticated;

-- ---------- Dữ liệu người dùng: tài khoản bị khóa không đọc/ghi được, admin được xem ----------
drop policy if exists "Users read own data"   on public.user_data;
drop policy if exists "Users insert own data" on public.user_data;
drop policy if exists "Users update own data" on public.user_data;
drop policy if exists "Users delete own data" on public.user_data;
drop policy if exists "Admins read all data"  on public.user_data;

create policy "Users read own data"   on public.user_data for select to authenticated using ((select auth.uid()) = user_id and (select public.not_banned()));
create policy "Users insert own data" on public.user_data for insert to authenticated with check ((select auth.uid()) = user_id and (select public.not_banned()));
create policy "Users update own data" on public.user_data for update to authenticated using ((select auth.uid()) = user_id and (select public.not_banned())) with check ((select auth.uid()) = user_id);
create policy "Users delete own data" on public.user_data for delete to authenticated using ((select auth.uid()) = user_id and (select public.not_banned()));
create policy "Admins read all data"  on public.user_data for select to authenticated using ((select public.is_admin()));

-- ---------- Thư viện bộ từ: admin được thêm / sửa / xóa ----------
drop policy if exists "Admins insert library" on public.library_sets;
drop policy if exists "Admins update library" on public.library_sets;
drop policy if exists "Admins delete library" on public.library_sets;
create policy "Admins insert library" on public.library_sets for insert to authenticated with check ((select public.is_admin()));
create policy "Admins update library" on public.library_sets for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete library" on public.library_sets for delete to authenticated using ((select public.is_admin()));
grant insert, update, delete on public.library_sets to authenticated;

-- ---------- Thông báo gửi tới mọi người ----------
create table if not exists public.announcements (
  id         bigint generated always as identity primary key,
  title      text not null check (char_length(title) between 1 and 120),
  body       text not null default '' check (char_length(body) <= 500),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users (id) on delete set null
);
alter table public.announcements enable row level security;

drop policy if exists "Anyone can read announcements" on public.announcements;
drop policy if exists "Admins post announcements"     on public.announcements;
drop policy if exists "Admins delete announcements"   on public.announcements;
create policy "Anyone can read announcements" on public.announcements for select to anon, authenticated using (true);
create policy "Admins post announcements"     on public.announcements for insert to authenticated with check ((select public.is_admin()));
create policy "Admins delete announcements"   on public.announcements for delete to authenticated using ((select public.is_admin()));

grant select on public.announcements to anon, authenticated;
grant insert, delete on public.announcements to authenticated;
