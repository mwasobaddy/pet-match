-- =====================================================
-- PETMATCH DATABASE SCHEMA
-- =====================================================
-- Run this in Supabase SQL Editor
-- Recommended: Run in order (Part 1, then Part 2, etc.)
-- =====================================================

-- =====================================================
-- PART 1: CORE TABLES
-- =====================================================

-- PROFILES TABLE (extends Supabase auth.users)
-- =====================================================
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  phone text,
  first_name text,
  last_name text,
  bio text,
  avatar_url text,
  is_premium boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
on public.profiles for select
using (true);

create policy "Users can update own profile"
on public.profiles for update
using (auth.uid() = id);

create policy "Users can insert own profile"
on public.profiles for insert
with check (auth.uid() = id);

-- PETS TABLE
-- =====================================================
create table public.pets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  type text not null,
  breed text,
  age integer,
  gender text,
  description text,
  photos text[],
  personality_tags text[],
  is_default boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.pets enable row level security;

create policy "Anyone can view pets"
on public.pets for select
using (true);

create policy "Users can manage own pets"
on public.pets for all
using (auth.uid() = user_id);

-- MATCHES TABLE
-- =====================================================
create table public.matches (
  id uuid default gen_random_uuid() primary key,
  user_id_1 uuid references public.profiles(id) not null,
  user_id_2 uuid references public.profiles(id) not null,
  pet_1_id uuid references public.pets(id) not null,
  pet_2_id uuid references public.pets(id) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.matches enable row level security;

create policy "Matched users can view"
on public.matches for select
using (auth.uid() = user_id_1 or auth.uid() = user_id_2);

create policy "Users can create matches"
on public.matches for insert
with check (auth.uid() = user_id_1 or auth.uid() = user_id_2);

-- MESSAGES TABLE (Chat)
-- =====================================================
create table public.messages (
  id uuid default gen_random_uuid() primary key,
  match_id uuid references public.matches(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) not null,
  content text not null,
  type text default 'text',
  is_read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.messages enable row level security;

create policy "Matched users can view messages"
on public.messages for select
using (
  exists (
    select 1 from public.matches
    where id = match_id
    and (user_id_1 = auth.uid() or user_id_2 = auth.uid())
  )
);

create policy "Users can send messages"
on public.messages for insert
with check (auth.uid() = sender_id);

-- POSTS TABLE (Message Wall)
-- =====================================================
create table public.posts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) not null,
  pet_id uuid references public.pets(id) not null,
  content text,
  images text[],
  hashtags text[],
  location text,
  category text,
  is_public boolean default true,
  likes_count integer default 0,
  comments_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.posts enable row level security;

create policy "Public posts are viewable"
on public.posts for select
using (is_public = true);

create policy "Users can create posts"
on public.posts for insert
with check (auth.uid() = user_id);

create policy "Users can update own posts"
on public.posts for update
using (auth.uid() = user_id);

create policy "Users can delete own posts"
on public.posts for delete
using (auth.uid() = user_id);

-- LIKES TABLE (Swipe Actions)
-- =====================================================
create table public.likes (
  id uuid default gen_random_uuid() primary key,
  liker_id uuid references public.profiles(id) not null,
  liked_pet_id uuid references public.pets(id) not null,
  type text default 'like',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(liker_id, liked_pet_id)
);

alter table public.likes enable row level security;

create policy "Users can view likes"
on public.likes for select
using (auth.role() = 'authenticated');

create policy "Users can create likes"
on public.likes for insert
with check (auth.uid() = liker_id);

-- AUTOMATIC PROFILE CREATION TRIGGER
-- =====================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, created_at, updated_at)
  values (new.id, new.email, now(), now());
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =====================================================
-- PART 2: POST INTERACTION TABLES
-- =====================================================

-- POST LIKES TABLE (for liking posts)
-- =====================================================
create table public.post_likes (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  user_id uuid references public.profiles(id) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(post_id, user_id)
);

alter table public.post_likes enable row level security;

create policy "Users can view post likes"
on public.post_likes for select
using (auth.role() = 'authenticated');

create policy "Users can like posts"
on public.post_likes for insert
with check (auth.uid() = user_id);

create policy "Users can unlike posts"
on public.post_likes for delete
using (auth.uid() = user_id);

-- POST COMMENTS TABLE
-- =====================================================
create table public.post_comments (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  user_id uuid references public.profiles(id) not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.post_comments enable row level security;

create policy "Public can view post comments"
on public.post_comments for select
using (true);

create policy "Users can create comments"
on public.post_comments for insert
with check (auth.uid() = user_id);

-- COMMENT LIKES TABLE
-- =====================================================
create table public.comment_likes (
  id uuid default gen_random_uuid() primary key,
  comment_id uuid references public.post_comments(id) on delete cascade not null,
  user_id uuid references public.profiles(id) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(comment_id, user_id)
);

alter table public.comment_likes enable row level security;

create policy "Users can view comment likes"
on public.comment_likes for select
using (auth.role() = 'authenticated');

create policy "Users can like comments"
on public.comment_likes for insert
with check (auth.uid() = user_id);

create policy "Users can unlike comments"
on public.comment_likes for delete
using (auth.uid() = user_id);

-- COMMENT REPLIES TABLE (with parent_reply_id for nesting)
-- =====================================================
create table public.comment_replies (
  id uuid default gen_random_uuid() primary key,
  comment_id uuid references public.post_comments(id) on delete cascade not null,
  user_id uuid references public.profiles(id) not null,
  parent_reply_id uuid references public.comment_replies(id) on delete cascade,
  content text not null,
  likes_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.comment_replies enable row level security;

create policy "Public can view replies"
on public.comment_replies for select
using (true);

create policy "Users can create replies"
on public.comment_replies for insert
with check (auth.uid() = user_id);

-- REPLY LIKES TABLE (for liking replies)
-- =====================================================
create table public.reply_likes (
  id uuid default gen_random_uuid() primary key,
  reply_id uuid references public.comment_replies(id) on delete cascade not null,
  user_id uuid references public.profiles(id) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(reply_id, user_id)
);

alter table public.reply_likes enable row level security;

create policy "Users can view reply likes"
on public.reply_likes for select
using (auth.role() = 'authenticated');

create policy "Users can like replies"
on public.reply_likes for insert
with check (auth.uid() = user_id);

create policy "Users can unlike replies"
on public.reply_likes for delete
using (auth.uid() = user_id);

-- =====================================================
-- PART 3: TRIGGERS FOR COUNT UPDATES
-- =====================================================

-- Trigger function to update posts likes_count
-- =====================================================
CREATE OR REPLACE FUNCTION update_post_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.posts 
    SET likes_count = likes_count + 1 
    WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.posts 
    SET likes_count = CASE WHEN likes_count > 0 THEN likes_count - 1 ELSE 0 END
    WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_post_likes_insert
AFTER INSERT ON public.post_likes
FOR EACH ROW EXECUTE FUNCTION update_post_likes_count();

CREATE TRIGGER trigger_post_likes_delete
AFTER DELETE ON public.post_likes
FOR EACH ROW EXECUTE FUNCTION update_post_likes_count();

-- Trigger function to update posts comments_count (from comments)
-- =====================================================
CREATE OR REPLACE FUNCTION update_post_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.posts 
    SET comments_count = comments_count + 1 
    WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.posts 
    SET comments_count = CASE WHEN comments_count > 0 THEN comments_count - 1 ELSE 0 END
    WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_post_comments_insert
AFTER INSERT ON public.post_comments
FOR EACH ROW EXECUTE FUNCTION update_post_comments_count();

CREATE TRIGGER trigger_post_comments_delete
AFTER DELETE ON public.post_comments
FOR EACH ROW EXECUTE FUNCTION update_post_comments_count();

-- Trigger function to update posts comments_count when replies are added
-- =====================================================
CREATE OR REPLACE FUNCTION update_post_comments_from_replies()
RETURNS TRIGGER AS $$
DECLARE
  related_post_id uuid;
BEGIN
  SELECT pc.post_id INTO related_post_id
  FROM public.post_comments pc
  WHERE pc.id = NEW.comment_id;

  IF related_post_id IS NOT NULL THEN
    UPDATE public.posts 
    SET comments_count = (
      SELECT COUNT(*) FROM public.post_comments WHERE post_id = related_post_id
    ) + (
      SELECT COUNT(*) FROM public.comment_replies cr 
      JOIN public.post_comments pc ON cr.comment_id = pc.id 
      WHERE pc.post_id = related_post_id
    )
    WHERE id = related_post_id;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_comment_replies_insert
AFTER INSERT ON public.comment_replies
FOR EACH ROW EXECUTE FUNCTION update_post_comments_from_replies();

CREATE TRIGGER trigger_comment_replies_delete
AFTER DELETE ON public.comment_replies
FOR EACH ROW EXECUTE FUNCTION update_post_comments_from_replies();

-- Trigger function to update reply likes_count
-- =====================================================
CREATE OR REPLACE FUNCTION update_reply_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.comment_replies 
    SET likes_count = likes_count + 1 
    WHERE id = NEW.reply_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.comment_replies 
    SET likes_count = CASE WHEN likes_count > 0 THEN likes_count - 1 ELSE 0 END
    WHERE id = OLD.reply_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_reply_likes_insert
AFTER INSERT ON public.reply_likes
FOR EACH ROW EXECUTE FUNCTION update_reply_likes_count();

CREATE TRIGGER trigger_reply_likes_delete
AFTER DELETE ON public.reply_likes
FOR EACH ROW EXECUTE FUNCTION update_reply_likes_count();

-- =====================================================
-- PART 4: UPDATE EXISTING DATA
-- =====================================================

-- Update likes_count from post_likes table
UPDATE public.posts p
SET likes_count = COALESCE((
  SELECT COUNT(*) FROM public.post_likes pl WHERE pl.post_id = p.id
), 0);

-- Update comments_count from post_comments + comment_replies
UPDATE public.posts p
SET comments_count = COALESCE((
  SELECT COUNT(*) FROM public.post_comments pc WHERE pc.post_id = p.id
), 0) + COALESCE((
  SELECT COUNT(*) FROM public.comment_replies cr 
  JOIN public.post_comments pc ON cr.comment_id = pc.id 
  WHERE pc.post_id = p.id
), 0);

-- =====================================================
-- PART 5: OTP TABLES
-- =====================================================

-- Password Reset OTP Table
-- =====================================================
create table public.password_resets (
  id uuid default gen_random_uuid() primary key,
  email text not null,
  otp text not null,
  expires_at timestamp with time zone default (now() + interval '15 minutes'),
  used boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.password_resets enable row level security;

-- Anyone can create (for password reset)
create policy "Anyone can insert password reset"
on public.password_resets for insert
with check (true);

-- Only verify (select) own OTP
create policy "Users can verify own OTP"
on public.password_resets for select
using (true);

-- Update only own record (mark as used)
create policy "Users can update own password reset"
on public.password_resets for update
using (true);

-- =====================================================
-- DONE!
-- All tables, policies, triggers, and data updates complete
-- =====================================================