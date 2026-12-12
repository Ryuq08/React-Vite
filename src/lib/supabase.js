// เชื่อม Supabase (ล็อกอิน + เก็บเซฟเกมบน server)
// publishable key ใส่ในเว็บได้ ความปลอดภัยมาจาก Row Level Security ใน supabase/schema.sql
// ไม่ได้ตั้งค่าใน .env = supabase เป็น null แล้วแอปเก็บข้อมูลในเครื่องเหมือนเดิม
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase = url && key ? createClient(url, key) : null

// อ่านเซฟของผู้เล่น (ไม่มีแถว = ผู้เล่นใหม่ คืน null)
export async function loadCloudSave(userId) {
  const { data, error } = await supabase.from('saves').select('entries, player').eq('user_id', userId).maybeSingle()
  if (error) throw error
  return data
}

export async function saveCloudSave(userId, { entries, player }) {
  const { error } = await supabase
    .from('saves')
    .upsert({ user_id: userId, entries, player, updated_at: new Date().toISOString() })
  if (error) throw error
}

// ตารางอันดับ: ชื่อ ฮีโร่ EXP ประวัติรายวันของทุกคน (ไม่มีบันทึกอารมณ์) ดู supabase/leaderboard.sql
// shortcut: ดึงทุกคนแล้วเรียงในเครื่อง พอสำหรับผู้เล่นหลักร้อย ถ้าคนเยอะมากค่อยย้ายไปเรียง/ตัดใน SQL
export async function fetchLeaderboard() {
  const { data, error } = await supabase.rpc('leaderboard')
  if (error) throw error
  return data
}

// token ของคนที่ล็อกอินอยู่ เอาไว้แนบตอนเรียก /api/analyze
export async function accessToken() {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token ?? null
}
