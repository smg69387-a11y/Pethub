-- PetHub Supabase schema v2. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.pets (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 client_ref text not null,
 name text not null check (char_length(name) between 1 and 60),
 animal_type text not null check (char_length(animal_type) between 1 and 30),
 breed text,
 birth_date date,
 weight_kg numeric(7,2) check (weight_kg is null or weight_kg > 0),
 image_url text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(owner_id,client_ref),
 unique(id,owner_id)
);
create table if not exists public.pet_records (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 client_ref text not null,
 pet_id uuid not null,
 record_type text not null check(record_type in ('reminder','health','weight','expense')),
 title text not null check(char_length(title) between 1 and 120),
 record_date date,
 category text,
 note text check(note is null or char_length(note)<=2000),
 weight_kg numeric(7,2) check(weight_kg is null or weight_kg>0),
 amount numeric(12,2) check(amount is null or amount>=0),
 created_at timestamptz not null default now(),
 unique(owner_id,client_ref),
 foreign key(pet_id,owner_id) references public.pets(id,owner_id) on delete cascade
);
create table if not exists public.community_posts (
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null references auth.users(id) on delete cascade,
 client_ref text not null,
 title text not null check(char_length(title) between 1 and 120),
 body text not null check(char_length(body) between 1 and 3000),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(author_id,client_ref)
);

-- Upgrade existing v1 installations safely (tables may already exist).
alter table public.pets add column if not exists client_ref text;
update public.pets set client_ref=id::text where client_ref is null;
alter table public.pets alter column client_ref set not null;
create unique index if not exists pets_owner_client_ref_uq on public.pets(owner_id,client_ref);

alter table public.pet_records add column if not exists client_ref text;
update public.pet_records set client_ref=id::text where client_ref is null;
alter table public.pet_records alter column client_ref set not null;
create unique index if not exists pet_records_owner_client_ref_uq on public.pet_records(owner_id,client_ref);

alter table public.community_posts add column if not exists client_ref text;
update public.community_posts set client_ref=id::text where client_ref is null;
alter table public.community_posts alter column client_ref set not null;
create unique index if not exists community_posts_author_client_ref_uq on public.community_posts(author_id,client_ref);

create index if not exists pets_owner_idx on public.pets(owner_id);
create index if not exists records_owner_pet_date_idx on public.pet_records(owner_id,pet_id,record_date desc);
create index if not exists community_posts_created_idx on public.community_posts(created_at desc);
alter table public.pets enable row level security;
alter table public.pet_records enable row level security;
alter table public.community_posts enable row level security;
drop policy if exists "owners manage their pets" on public.pets;
create policy "owners manage their pets" on public.pets for all to authenticated
 using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));
drop policy if exists "owners manage records for their pets" on public.pet_records;
create policy "owners manage records for their pets" on public.pet_records for all to authenticated
 using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()) and exists(select 1 from public.pets p where p.id=pet_id and p.owner_id=(select auth.uid())));
drop policy if exists "authenticated users read community posts" on public.community_posts;
create policy "authenticated users read community posts" on public.community_posts for select to authenticated using(true);
drop policy if exists "users create their own community posts" on public.community_posts;
create policy "users create their own community posts" on public.community_posts for insert to authenticated with check(author_id=(select auth.uid()));
drop policy if exists "authors update their own community posts" on public.community_posts;
create policy "authors update their own community posts" on public.community_posts for update to authenticated using(author_id=(select auth.uid())) with check(author_id=(select auth.uid()));
drop policy if exists "authors delete their own community posts" on public.community_posts;
create policy "authors delete their own community posts" on public.community_posts for delete to authenticated using(author_id=(select auth.uid()));
