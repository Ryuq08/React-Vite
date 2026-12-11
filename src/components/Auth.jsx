import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import Icon from './Icon.jsx'

// แปลข้อความ error ที่เจอบ่อยเป็นภาษาไทย ที่เหลือแสดงตามจริง
const ERRORS = {
  'Invalid login credentials': 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
  'User already registered': 'อีเมลนี้สมัครไว้แล้ว ลองเข้าสู่ระบบแทน',
  'Email not confirmed': 'ยังไม่ได้ยืนยันอีเมล เช็คกล่องจดหมาย (รวมถึง Junk/Spam)',
}
const thai = (msg) => ERRORS[msg] || (msg?.includes('at least 6') ? 'รหัสผ่านต้องยาวอย่างน้อย 6 ตัว' : msg)

const TITLES = { signin: 'เข้าสู่ระบบ', signup: 'สมัครสมาชิก', reset: 'ลืมรหัสผ่าน', newpass: 'ตั้งรหัสผ่านใหม่' }

// หน้าเข้าแอป: mode = welcome | signin | signup | reset | newpass (มาจากลิงก์รีเซ็ตรหัสในอีเมล)
export default function Auth({ recovery = false, onRecovered }) {
  const [mode, setMode] = useState(recovery ? 'newpass' : 'welcome')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  function go(next) {
    setMode(next)
    setError('')
    setInfo('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setInfo('')
    const site = window.location.origin
    let res
    if (mode === 'signin') res = await supabase.auth.signInWithPassword({ email, password })
    if (mode === 'signup') {
      res = await supabase.auth.signUp({ email, password, options: { data: { name: name.trim() }, emailRedirectTo: site } })
      // เปิดยืนยันอีเมลไว้ = ยังไม่ได้ session ต้องไปกดลิงก์ในอีเมลก่อน
      if (!res.error && !res.data.session) setInfo('สมัครแล้ว! เช็คอีเมลแล้วกดลิงก์ยืนยัน จากนั้นกลับมาเข้าสู่ระบบ')
    }
    if (mode === 'reset') {
      res = await supabase.auth.resetPasswordForEmail(email, { redirectTo: site })
      if (!res.error) setInfo('ส่งลิงก์ตั้งรหัสใหม่ไปที่อีเมลแล้ว')
    }
    if (mode === 'newpass') {
      res = await supabase.auth.updateUser({ password })
      if (!res.error) onRecovered?.()
    }
    if (res?.error) setError(thai(res.error.message))
    setBusy(false)
  }

  if (mode === 'welcome') {
    return (
      <main className="auth splash">
        <div className="auth-brand">
          <div className="splash-logo" aria-hidden="true"><Icon name="sword" size={56} /></div>
          <h1>MoodQuest</h1>
          <p className="sub">เขียนความรู้สึก เปลี่ยนเป็นบอส แล้วเอาชนะมันด้วยชีวิตจริง</p>
        </div>
        <div className="splash-actions">
          <button onClick={() => go('signup')}>เริ่มผจญภัย</button>
          <button className="link" onClick={() => go('signin')}>มีบัญชีแล้ว · เข้าสู่ระบบ</button>
        </div>
      </main>
    )
  }

  return (
    <main className="auth">
      <div className="auth-brand">
        <h1>MoodQuest</h1>
        <p className="sub">เขียนความรู้สึก เปลี่ยนเป็นบอส แล้วเอาชนะมันด้วยชีวิตจริง</p>
      </div>

      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>{TITLES[mode]}</h2>

        {mode === 'signup' && (
          <label>
            ชื่อผู้กล้า
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={30} autoComplete="nickname" />
          </label>
        )}
        {mode !== 'newpass' && (
          <label>
            อีเมล
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </label>
        )}
        {mode !== 'reset' && (
          <label>
            {mode === 'newpass' ? 'รหัสผ่านใหม่' : 'รหัสผ่าน'}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            />
          </label>
        )}

        {error && <p className="auth-msg error" role="alert">{error}</p>}
        {info && <p className="auth-msg" role="status">{info}</p>}

        <button type="submit" disabled={busy}>{busy ? 'กำลังส่ง...' : TITLES[mode]}</button>

        <div className="auth-links">
          {mode === 'signin' && (
            <>
              <button type="button" onClick={() => go('signup')}>ยังไม่มีบัญชี? สมัคร</button>
              <button type="button" onClick={() => go('reset')}>ลืมรหัสผ่าน</button>
            </>
          )}
          {(mode === 'signup' || mode === 'reset') && (
            <button type="button" onClick={() => go('signin')}>‹ กลับไปเข้าสู่ระบบ</button>
          )}
        </div>
      </form>
    </main>
  )
}
