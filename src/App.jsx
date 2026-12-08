import Journal from './components/Journal.jsx'

export default function App() {
  return (
    <main className="app">
      <header className="app-header">
        <p className="tag">LV.1 · ผู้กล้ามือใหม่</p>
        <h1>MoodQuest</h1>
        <p className="sub">เขียนความรู้สึก เปลี่ยนเป็นบอส แล้วเอาชนะมันด้วยชีวิตจริง</p>
      </header>
      <Journal />
    </main>
  )
}
