import { useCallback, useEffect, useRef, useState } from 'react'
import App from './App.jsx'
import Auth from './components/Auth.jsx'
import { supabase, loadCloudSave, saveCloudSave } from './lib/supabase.js'
import { loadEntries, saveEntries, loadPlayer, savePlayer, clearLocalSave } from './lib/storage.js'

const SAVE_DELAY = 1000 // รอให้กดเสร็จก่อนค่อยส่งขึ้น server (ไม่ยิงทุกคลิก)

// ไม่ได้ตั้งค่า Supabase = เล่นแบบเก็บในเครื่องเหมือนเดิม
export default function Root() {
  return supabase ? <CloudRoot /> : <App />
}

function CloudRoot() {
  const [session, setSession] = useState(undefined) // undefined = กำลังเช็ค, null = ยังไม่ล็อกอิน
  const [recovery, setRecovery] = useState(false) // กดลิงก์รีเซ็ตรหัสมาจากอีเมล
  const [readyFor, setReadyFor] = useState(null) // user id ที่โหลดเซฟเสร็จแล้ว
  const [status, setStatus] = useState('saved') // saving | saved | error
  const pending = useRef(null) // { timer, userId, data } ที่ยังไม่ได้ส่ง
  const userId = session?.user.id

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // ล็อกอินแล้ว: ดึงเซฟจาก server มาไว้ในเครื่อง ถ้ายังไม่มี (บัญชีใหม่) เอาข้อมูลในเครื่องขึ้นไปแทน
  useEffect(() => {
    if (!userId) return
    let cancelled = false
    loadCloudSave(userId)
      .then(async (save) => {
        if (save) {
          saveEntries(save.entries)
          savePlayer(save.player)
        } else {
          await saveCloudSave(userId, { entries: loadEntries(), player: loadPlayer() })
        }
        if (!cancelled) setReadyFor(userId)
      })
      .catch(() => !cancelled && setStatus('error'))
    return () => { cancelled = true }
  }, [userId])

  const flush = useCallback(async () => {
    const p = pending.current
    if (!p) return
    clearTimeout(p.timer)
    pending.current = null
    try {
      await saveCloudSave(p.userId, p.data)
      setStatus('saved')
    } catch {
      setStatus('error') // ข้อมูลยังอยู่ในเครื่อง ครั้งหน้าที่มีการเปลี่ยนแปลงจะส่งใหม่
    }
  }, [])

  const onSync = useCallback(
    (data) => {
      if (!userId) return
      clearTimeout(pending.current?.timer)
      pending.current = { userId, data, timer: setTimeout(flush, SAVE_DELAY) }
      setStatus('saving')
    },
    [userId, flush],
  )

  async function signOut() {
    await flush() // ส่งของที่ค้างก่อน ไม่ให้ข้อมูลหาย
    await supabase.auth.signOut({ scope: 'local' })
    clearLocalSave()
    setReadyFor(null)
  }

  if (session === undefined) return <p className="auth-loading">กำลังโหลด...</p>
  if (!session || recovery) return <Auth recovery={recovery} onRecovered={() => setRecovery(false)} />
  if (readyFor !== userId) {
    return <p className="auth-loading">{status === 'error' ? 'โหลดเซฟไม่สำเร็จ ลองรีเฟรชหน้า' : 'กำลังโหลดเซฟ...'}</p>
  }
  return <App key={userId} user={session.user} onSync={onSync} onSignOut={signOut} syncStatus={status} />
}
