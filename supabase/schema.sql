-- MoodQuest: ตารางเก็บเซฟเกมของผู้เล่น 1 คน = 1 แถว
-- วิธีใช้: Supabase > SQL Editor > New query > วางทั้งไฟล์ > Run (รันซ้ำได้ ไม่พัง)

create table if not exists public.saves (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  entries jsonb not null default '[]'::jsonb,   -- บันทึกอารมณ์
  player jsonb not null default '{}'::jsonb,    -- EXP เควส การต่อสู้ ประวัติ
  updated_at timestamptz not null default now()
);

-- เปิด Row Level Security: ถ้าไม่มี policy ใครก็อ่าน/เขียนไม่ได้
alter table public.saves enable row level security;

-- โปรเจกต์ Supabase ใหม่ไม่เปิดตารางให้ Data API เอง ต้อง grant ให้คนที่ล็อกอิน (RLS ข้างล่างยังจำกัดแค่แถวของตัวเอง)
grant select, insert, update on public.saves to authenticated;

-- ให้แต่ละคนเห็นและแก้ได้เฉพาะแถวของตัวเอง
drop policy if exists "read own save" on public.saves;
create policy "read own save" on public.saves
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "insert own save" on public.saves;
create policy "insert own save" on public.saves
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "update own save" on public.saves;
create policy "update own save" on public.saves
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
