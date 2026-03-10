import { useEffect, useMemo, useState } from 'react'

type Participant = {
  id: number
  name: string
  avatarUrl?: string
}

const TALK_SECONDS = 90

const participants: Participant[] = [
  { id: 1, name: 'Katilimci 01', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Woman01' },
  { id: 2, name: 'Katilimci 02', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Man02' },
  { id: 3, name: 'Katilimci 03', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Man03' },
  { id: 4, name: 'Katilimci 04', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Man04' },
  { id: 5, name: 'Katilimci 05', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Woman05' },
  { id: 6, name: 'Katilimci 06', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Man06' },
  { id: 7, name: 'Katilimci 07', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Woman07' },
  { id: 8, name: 'Katilimci 08', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Man08' },
  { id: 9, name: 'Katilimci 09', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Woman09' },
  { id: 10, name: 'Katilimci 10', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Man10' },
  { id: 11, name: 'Katilimci 11', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Man11' },
  { id: 12, name: 'Katilimci 12', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Man12' },
  { id: 13, name: 'Katilimci 13', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Woman13' },
  { id: 14, name: 'Katilimci 14', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Man14' },
  { id: 15, name: 'Katilimci 15', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Woman15' },
  { id: 16, name: 'Katilimci 16', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Man16' },
  { id: 17, name: 'Katilimci 17', avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Woman17' },
]

const shuffle = (items: number[]) => {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const formatTime = (seconds: number) => {
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

function App() {
  const [order, setOrder] = useState<number[]>([])
  const [lastOrder, setLastOrder] = useState<number[]>([])
  const [currentPos, setCurrentPos] = useState(0)
  const [remaining, setRemaining] = useState(TALK_SECONDS)
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)

  const progress = useMemo(() => Math.max(0, (remaining / TALK_SECONDS) * 100), [remaining])
  const currentId = order[currentPos]
  const currentPerson = participants.find((p) => p.id === currentId)

  const startSession = () => {
    const hasActiveSession = order.length > 0 && !finished
    if (hasActiveSession) {
      const approved = window.confirm(
        'Mevcut daily sırası sıfırlanacak. Yeniden başlatmak istiyor musunuz?',
      )

      if (!approved) {
        return
      }
    }

    const ids = participants.map((p) => p.id)
    let shuffled = shuffle(ids)
    let tries = 0

    // Avoid repeating exactly the same order in back-to-back sessions.
    while (lastOrder.length === ids.length && shuffled.join(',') === lastOrder.join(',') && tries < 8) {
      shuffled = shuffle(ids)
      tries += 1
    }

    setLastOrder(shuffled)
    setOrder(shuffled)
    setCurrentPos(0)
    setRemaining(TALK_SECONDS)
    setFinished(false)
    setRunning(true)
  }

  const goNext = () => {
    setRemaining(TALK_SECONDS)
    setCurrentPos((prev) => {
      const next = prev + 1
      if (next >= order.length) {
        setRunning(false)
        setFinished(true)
        return prev
      }
      return next
    })
  }

  const endDaily = () => {
    const approved = window.confirm(
      'Daily toplantisini bitirmek istiyor musunuz? Bu islem aktif sirayi durdurur.',
    )

    if (!approved) {
      return
    }

    setRunning(false)
    setFinished(true)
  }

  useEffect(() => {
    if (!running || finished || order.length === 0) {
      return
    }

    const timer = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer)
          goNext()
          return TALK_SECONDS
        }
        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [running, finished, order.length, currentPos])

  return (
    <div className="page">
      <main className="board">
        <section className="stage">
          <h1>Daily Konuşma Sırası</h1>
          <p className="hint">Kişi başı süre : 1.5 dakika</p>

          {!running && order.length === 0 && (
            <button className="btn primary" onClick={startSession}>
              BAŞLAT
            </button>
          )}

          {order.length > 0 && !finished && (
            <>
              <div className="active-card">
                <span className="label">Şu an konuşan</span>
                <h2>{currentPerson?.name}</h2>
                <div className="time">{formatTime(remaining)}</div>
                <div className="progress">
                  <div className="fill" style={{ width: `${progress}%` }} />
                </div>
              </div>

              <div className="actions">
                <button className="btn" onClick={goNext}>
                  İlerle
                </button>
                <button className="btn ghost" onClick={() => setRunning((prev) => !prev)}>
                  {running ? 'Duraklat' : 'Devam Et'}
                </button>
                <button className="btn ghost" onClick={startSession}>
                  Yeniden Başlat
                </button>
              </div>
              <div className="danger-zone">
                <button className="btn danger" onClick={endDaily}>
                  Daily'i Bitir
                </button>
              </div>
            </>
          )}

          {finished && (
            <div className="finished">
              <h2>Liste tamamlandı.</h2>
              <button className="btn primary" onClick={startSession}>
                Yeniden Başlat
              </button>
            </div>
          )}
        </section>

        <aside className="panel">
          <h3>Katılımcılar</h3>
          <ul>
            {participants.map((person) => {
              const position = order.indexOf(person.id)
              const isCurrent = position === currentPos && !finished && order.length > 0
              const isDone = position !== -1 && position < currentPos
              const isWaiting = position > currentPos

              return (
                <li
                  key={person.id}
                  className={[
                    isCurrent ? 'current' : '',
                    isDone ? 'done' : '',
                    isWaiting ? 'waiting' : '',
                  ]
                    .join(' ')
                    .trim()}
                >
                  {person.avatarUrl ? (
                    <img src={person.avatarUrl} alt={person.name} />
                  ) : (
                    <div className="avatar-fallback">{person.name.slice(0, 1)}</div>
                  )}
                  <div>
                    <strong>{person.name}</strong>
                    <span>
                      {position === -1 ? 'Henuz sırada değil' : `Sira: ${position + 1}`}
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        </aside>
      </main>
    </div>
  )
}

export default App
