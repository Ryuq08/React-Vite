-- MoodQuest: ตารางอันดับ
-- วิธีใช้: Supabase > SQL Editor > New query > วางทั้งไฟล์ > Run (รันซ้ำได้)
-- ฟังก์ชันนี้คืนเฉพาะ ชื่อ ฮีโร่ EXP และประวัติเควส/ชนะรายวัน ของทุกคน
-- ไม่คืนบันทึกอารมณ์ (entries) อีเมล หรือ user_id ของคนอื่น
-- security definer = อ่านข้ามแถวได้เฉพาะผ่านฟังก์ชันนี้ RLS ของตาราง saves ยังเหมือนเดิม

create or replace function public.leaderboard()
returns table (name text, hero jsonb, exp int, history jsonb, me boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select
    left(coalesce(nullif(trim(s.player->>'name'), ''), 'ผู้กล้า'), 20),
    s.player->'hero',
    coalesce((s.player->>'exp')::numeric, 0)::int,
    coalesce(s.player->'history', '{}'::jsonb),
    s.user_id = (select auth.uid())
  from public.saves s
  where coalesce((s.player->>'hideRank')::boolean, false) = false
     or s.user_id = (select auth.uid())
$$;

revoke execute on function public.leaderboard() from public, anon;
grant execute on function public.leaderboard() to authenticated;
