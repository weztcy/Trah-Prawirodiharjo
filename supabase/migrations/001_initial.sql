create extension if not exists pgcrypto;

create table if not exists public.family_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(trim(full_name)) > 0),
  nickname text,
  gender text not null default 'Tidak disebutkan',
  birth_date date,
  birth_place text,
  death_date date,
  is_alive boolean not null default true,
  residence text,
  occupation text,
  biography text,
  avatar_path text,
  is_simulation boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.family_units (
  id uuid primary key default gen_random_uuid(),
  relationship_type text not null default 'marriage',
  marriage_date date,
  relationship_status text not null default 'active',
  generation integer not null default 1 check (generation > 0),
  is_simulation boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.family_unit_partners (
  id uuid primary key default gen_random_uuid(),
  family_unit_id uuid not null references public.family_units(id) on delete cascade,
  member_id uuid not null references public.family_members(id) on delete cascade,
  partner_order smallint not null default 0,
  unique (family_unit_id, member_id)
);

create table if not exists public.family_unit_children (
  id uuid primary key default gen_random_uuid(),
  family_unit_id uuid not null references public.family_units(id) on delete cascade,
  member_id uuid not null references public.family_members(id) on delete cascade,
  relationship_type text not null default 'biological',
  birth_order integer,
  updated_at timestamptz not null default now(),
  unique (family_unit_id, member_id),
  unique (member_id)
);

create table if not exists public.tree_settings (
  id uuid primary key default gen_random_uuid(),
  family_name text not null default 'Trah Prawirodiharjo',
  root_family_unit_id uuid references public.family_units(id),
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.family_roots (
  id uuid primary key default gen_random_uuid(),
  root_family_unit_id uuid not null references public.family_units(id),
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  action_type text not null,
  entity_type text not null,
  entity_id uuid,
  previous_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);

create index if not exists family_members_name_idx on public.family_members using gin (to_tsvector('simple', full_name));
create index if not exists family_units_generation_idx on public.family_units (generation);
create index if not exists activity_logs_created_idx on public.activity_logs (created_at desc);
create index if not exists family_children_unit_idx on public.family_unit_children (family_unit_id, birth_order);
create unique index if not exists family_members_full_name_normalized_idx
  on public.family_members (lower(regexp_replace(trim(full_name), '\s+', ' ', 'g')));
create unique index if not exists family_members_nickname_normalized_idx
  on public.family_members (lower(regexp_replace(trim(nickname), '\s+', ' ', 'g')))
  where nickname is not null and length(trim(nickname)) > 0;

create or replace function public.validate_family_child_relation() returns trigger language plpgsql security invoker set search_path = public as $$
begin
  if exists (select 1 from family_unit_partners where family_unit_id = new.family_unit_id and member_id = new.member_id) then
    raise exception 'Seseorang tidak dapat menjadi anak dari family unit yang sama';
  end if;
  if exists (select 1 from family_unit_children where family_unit_id = new.family_unit_id and member_id = new.member_id and id <> coalesce(new.id, gen_random_uuid())) then
    raise exception 'Hubungan anak duplikat';
  end if;
  return new;
end;
$$;
drop trigger if exists validate_family_child_relation on public.family_unit_children;
create trigger validate_family_child_relation before insert or update on public.family_unit_children for each row execute function public.validate_family_child_relation();

create or replace function public.set_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
drop trigger if exists family_members_updated_at on public.family_members;
create trigger family_members_updated_at before update on public.family_members for each row execute function public.set_updated_at();
drop trigger if exists family_units_updated_at on public.family_units;
create trigger family_units_updated_at before update on public.family_units for each row execute function public.set_updated_at();
drop trigger if exists family_children_updated_at on public.family_unit_children;
create trigger family_children_updated_at before update on public.family_unit_children for each row execute function public.set_updated_at();
drop trigger if exists tree_settings_updated_at on public.tree_settings;
create trigger tree_settings_updated_at before update on public.tree_settings for each row execute function public.set_updated_at();

alter table public.family_members enable row level security;
alter table public.family_units enable row level security;
alter table public.family_unit_partners enable row level security;
alter table public.family_unit_children enable row level security;
alter table public.family_roots enable row level security;
alter table public.tree_settings enable row level security;
alter table public.activity_logs enable row level security;

create policy "authenticated family members can read" on public.family_members for select to authenticated using (true);
create policy "authenticated family members can write" on public.family_members for all to authenticated using (true) with check (true);
create policy "authenticated family units can read" on public.family_units for select to authenticated using (true);
create policy "authenticated family units can write" on public.family_units for all to authenticated using (true) with check (true);
create policy "authenticated relation rows can read" on public.family_unit_partners for select to authenticated using (true);
create policy "authenticated relation rows can write" on public.family_unit_partners for all to authenticated using (true) with check (true);
create policy "authenticated child rows can read" on public.family_unit_children for select to authenticated using (true);
create policy "authenticated child rows can write" on public.family_unit_children for all to authenticated using (true) with check (true);
create policy "authenticated root rows can read" on public.family_roots for select to authenticated using (true);
create policy "authenticated root rows can write" on public.family_roots for all to authenticated using (true) with check (true);
create policy "authenticated tree settings can read" on public.tree_settings for select to authenticated using (true);
create policy "authenticated tree settings can write" on public.tree_settings for all to authenticated using (true) with check (true);
create policy "authenticated activity can read" on public.activity_logs for select to authenticated using (true);
create policy "authenticated activity can write" on public.activity_logs for insert to authenticated with check (true);

insert into storage.buckets (id, name, public) values ('family-photos', 'family-photos', false) on conflict (id) do nothing;
create policy "authenticated family photo read" on storage.objects for select to authenticated using (bucket_id = 'family-photos');
create policy "authenticated family photo write" on storage.objects for all to authenticated using (bucket_id = 'family-photos') with check (bucket_id = 'family-photos');

create or replace function public.delete_family_member(member_id uuid) returns void language plpgsql security invoker as $$
begin
  insert into public.activity_logs(actor_id, action_type, entity_type, entity_id, previous_data)
    select auth.uid(), 'member_deleted', 'family_member', id, to_jsonb(family_members) from public.family_members where id = delete_family_member.member_id;
  delete from public.family_unit_partners where family_unit_partners.member_id = delete_family_member.member_id;
  delete from public.family_unit_children where family_unit_children.member_id = delete_family_member.member_id;
  delete from public.family_roots
    where root_family_unit_id in (
      select id from public.family_units
      where not exists (select 1 from public.family_unit_partners where family_unit_id = family_units.id)
        and not exists (select 1 from public.family_unit_children where family_unit_id = family_units.id)
    );
  update public.tree_settings
    set root_family_unit_id = null
    where root_family_unit_id in (
      select id from public.family_units
      where not exists (select 1 from public.family_unit_partners where family_unit_id = family_units.id)
        and not exists (select 1 from public.family_unit_children where family_unit_id = family_units.id)
    );
  delete from public.family_units
    where not exists (select 1 from public.family_unit_partners where family_unit_id = family_units.id)
      and not exists (select 1 from public.family_unit_children where family_unit_id = family_units.id);
  delete from public.family_members where id = delete_family_member.member_id;
end;
$$;

create or replace function public.create_family_unit_with_partner(
  p_person_id uuid,
  p_full_name text,
  p_gender text default 'Tidak disebutkan',
  p_birth_date date default null,
  p_birth_place text default null,
  p_occupation text default null,
  p_avatar_path text default null
) returns uuid language plpgsql security invoker set search_path = public as $$
declare
  new_member_id uuid;
  new_unit_id uuid;
  parent_generation integer;
begin
  if not exists (select 1 from family_members where id = p_person_id) then raise exception 'Person pasangan tidak ditemukan'; end if;
  if trim(coalesce(p_full_name, '')) = '' then raise exception 'Nama pasangan wajib diisi'; end if;
  select coalesce(max(fu.generation), 1) into parent_generation
    from family_units fu join family_unit_partners fup on fup.family_unit_id = fu.id where fup.member_id = p_person_id;
  insert into family_members(full_name, gender, birth_date, birth_place, occupation, avatar_path, is_simulation, created_by)
    values (trim(p_full_name), p_gender, p_birth_date, p_birth_place, p_occupation, p_avatar_path, false, auth.uid()) returning id into new_member_id;
  insert into family_units(generation, is_simulation) values (parent_generation, false) returning id into new_unit_id;
  insert into family_unit_partners(family_unit_id, member_id, partner_order) values (new_unit_id, p_person_id, 0), (new_unit_id, new_member_id, 1);
  insert into activity_logs(actor_id, action_type, entity_type, entity_id, new_data) values (auth.uid(), 'spouse_added', 'family_unit', new_unit_id, jsonb_build_object('member_id', new_member_id, 'person_id', p_person_id));
  return new_unit_id;
end;
$$;

create or replace function public.create_family_child(
  p_parent_person_id uuid,
  p_full_name text,
  p_gender text default 'Tidak disebutkan',
  p_birth_date date default null,
  p_birth_place text default null,
  p_occupation text default null,
  p_avatar_path text default null
) returns uuid language plpgsql security invoker set search_path = public as $$
declare
  parent_unit_id uuid;
  parent_generation integer;
  new_member_id uuid;
begin
  select fu.id, fu.generation into parent_unit_id, parent_generation
    from family_units fu join family_unit_partners fup on fup.family_unit_id = fu.id
    where fup.member_id = p_parent_person_id
      and (select count(*) from family_unit_partners pair where pair.family_unit_id = fu.id) = 2
    order by fu.created_at limit 1;
  if parent_unit_id is null then raise exception 'Anak hanya dapat ditambahkan dari family unit dengan tepat dua pasangan'; end if;
  if trim(coalesce(p_full_name, '')) = '' then raise exception 'Nama anak wajib diisi'; end if;
  insert into family_members(full_name, gender, birth_date, birth_place, occupation, avatar_path, is_simulation, created_by)
    values (trim(p_full_name), p_gender, p_birth_date, p_birth_place, p_occupation, p_avatar_path, false, auth.uid()) returning id into new_member_id;
  insert into family_unit_children(family_unit_id, member_id) values (parent_unit_id, new_member_id);
  insert into activity_logs(actor_id, action_type, entity_type, entity_id, new_data) values (auth.uid(), 'child_added', 'family_member', new_member_id, jsonb_build_object('family_unit_id', parent_unit_id, 'generation', parent_generation + 1));
  return new_member_id;
exception when unique_violation then
  raise exception 'Anak sudah terhubung dengan family unit lain';
end;
$$;

create or replace function public.move_family_child(p_child_id uuid, p_target_family_unit_id uuid) returns void language plpgsql security invoker set search_path = public as $$
declare
  parent_count integer;
begin
  select count(*) into parent_count from family_unit_partners where family_unit_id = p_target_family_unit_id;
  if parent_count <> 2 then raise exception 'Family unit tujuan harus memiliki tepat dua pasangan'; end if;
  if exists (select 1 from family_unit_partners where family_unit_id = p_target_family_unit_id and member_id = p_child_id) then raise exception 'Anak tidak boleh menjadi pasangan pada family unit tujuan'; end if;
  delete from family_unit_children where member_id = p_child_id;
  insert into family_unit_children(family_unit_id, member_id) values (p_target_family_unit_id, p_child_id);
  insert into activity_logs(actor_id, action_type, entity_type, entity_id, new_data) values (auth.uid(), 'parent_relationship_updated', 'family_member', p_child_id, jsonb_build_object('family_unit_id', p_target_family_unit_id));
end;
$$;

-- Public map access. Mutations remain protected by the editor session in the application layer.
drop policy if exists "public family members can read" on public.family_members;
create policy "public family members can read" on public.family_members for select to anon, authenticated using (true);
drop policy if exists "public family units can read" on public.family_units;
create policy "public family units can read" on public.family_units for select to anon, authenticated using (true);
drop policy if exists "public relation rows can read" on public.family_unit_partners;
create policy "public relation rows can read" on public.family_unit_partners for select to anon, authenticated using (true);
drop policy if exists "public child rows can read" on public.family_unit_children;
create policy "public child rows can read" on public.family_unit_children for select to anon, authenticated using (true);
drop policy if exists "public root rows can read" on public.family_roots;
create policy "public root rows can read" on public.family_roots for select to anon, authenticated using (true);
drop policy if exists "public tree settings can read" on public.tree_settings;
create policy "public tree settings can read" on public.tree_settings for select to anon, authenticated using (true);
