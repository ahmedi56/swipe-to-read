import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { BOOKS, TOPICS, TOPIC_STYLE, paginate, loadFullText, searchGutendex, openLibraryCover } from './books.js'
import { LANGS, t } from './i18n.js'
import {
  LIVE, loadState, saveState, emptyState, sampleReaders, sampleMembers, samplePosts, SAMPLE_BOARD,
  liveInit, liveSave, liveReaders, livePosts, livePost, livePin, livePoints, liveBoard,
} from './store.js'

// Online features (full text, more books, real covers) need a normal web host.
// The single-file build for the Claude page turns them off because that page can't fetch.
const ONLINE = import.meta.env.VITE_OFFLINE !== '1'
const PER_PAGE_POINTS = 2
const TAKEAWAY_POINTS = 10
const SWIPES_BEFORE_BREAK = 10

const prefersReduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------------- pictures ---------------- */
function TopicShape({ shape, color }) {
  const p = { fill: color, opacity: 0.9 }
  switch (shape) {
    case 'leaf': return <path {...p} d="M20 80 C20 30 60 10 90 10 C90 50 70 85 25 85 Z M25 80 L70 30" stroke={color} strokeWidth="3" />
    case 'paw': return <g {...p}><ellipse cx="55" cy="62" rx="20" ry="16" /><circle cx="30" cy="40" r="8" /><circle cx="45" cy="28" r="8" /><circle cx="65" cy="28" r="8" /><circle cx="80" cy="40" r="8" /></g>
    case 'hands': return <g {...p}><circle cx="35" cy="45" r="22" /><circle cx="65" cy="45" r="22" opacity=".6" /></g>
    case 'heart': return <path {...p} d="M50 85 L15 50 A18 18 0 0 1 50 25 A18 18 0 0 1 85 50 Z" />
    case 'atom': return <g fill="none" stroke={color} strokeWidth="5"><ellipse cx="50" cy="50" rx="38" ry="14" /><ellipse cx="50" cy="50" rx="38" ry="14" transform="rotate(60 50 50)" /><ellipse cx="50" cy="50" rx="38" ry="14" transform="rotate(-60 50 50)" /><circle cx="50" cy="50" r="6" fill={color} /></g>
    default: return <g {...p}><circle cx="50" cy="50" r="36" fill="none" stroke={color} strokeWidth="6" /><path d="M50 22 L60 50 L50 78 L40 50 Z" /></g>
  }
}

function Cover({ book, big }) {
  const st = TOPIC_STYLE[book.topic]
  const [img, setImg] = useState(null)
  useEffect(() => {
    if (!ONLINE || !big) return
    let on = true
    openLibraryCover(book.title, book.author).then((u) => on && setImg(u)).catch(() => {})
    return () => { on = false }
  }, [book.id, big])
  const words = book.title.split(' ')
  const lines = []
  let cur = ''
  for (const w of words) { if ((cur + ' ' + w).trim().length > 14) { lines.push(cur.trim()); cur = w } else cur += ' ' + w }
  if (cur.trim()) lines.push(cur.trim())
  if (img) return <img src={img} alt="" className="w-full h-full object-cover rounded-2xl" />
  return (
    <svg viewBox="0 0 200 280" className="w-full h-full rounded-2xl shadow-lg" role="img" aria-label={book.title}>
      <rect width="200" height="280" rx="18" fill={book.color} />
      <rect x="0" y="0" width="16" height="280" fill="rgba(0,0,0,.18)" />
      <g transform="translate(55 150) scale(.9)"><TopicShape shape={st.shape} color="rgba(255,255,255,.55)" /></g>
      {lines.slice(0, 4).map((l, i) => (
        <text key={i} x="108" y={46 + i * 24} textAnchor="middle" fontSize="19" fontWeight="800" fill="#fff" fontFamily="'Baloo 2', sans-serif">{l}</text>
      ))}
      <text x="108" y="262" textAnchor="middle" fontSize="12" fill="rgba(255,255,255,.9)" fontFamily="'Baloo 2', sans-serif">{book.author}</text>
    </svg>
  )
}

// The happy book buddy who cheers when readers match.
function Buddy({ size = 120, mood = 'happy' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <rect x="22" y="20" width="76" height="86" rx="14" fill="#FFC93C" stroke="#1E1B3A" strokeWidth="4" />
      <rect x="22" y="20" width="14" height="86" rx="6" fill="#FF6B6B" stroke="#1E1B3A" strokeWidth="4" />
      <circle cx="54" cy="56" r="6" fill="#1E1B3A" /><circle cx="80" cy="56" r="6" fill="#1E1B3A" />
      <circle cx="56" cy="54" r="2" fill="#fff" /><circle cx="82" cy="54" r="2" fill="#fff" />
      <circle cx="46" cy="70" r="5" fill="#FF8FB1" /><circle cx="88" cy="70" r="5" fill="#FF8FB1" />
      {mood === 'happy'
        ? <path d="M56 72 Q67 86 78 72" fill="#FF6B6B" stroke="#1E1B3A" strokeWidth="4" strokeLinecap="round" />
        : <path d="M58 76 Q67 72 76 76" fill="none" stroke="#1E1B3A" strokeWidth="4" strokeLinecap="round" />}
      <path d="M22 60 Q6 50 10 34" fill="none" stroke="#1E1B3A" strokeWidth="4" strokeLinecap="round" />
      <path d="M98 60 Q114 50 110 34" fill="none" stroke="#1E1B3A" strokeWidth="4" strokeLinecap="round" />
      <path d="M44 106 v8 M76 106 v8" stroke="#1E1B3A" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

function StarIcon({ className = '', fill = '#FFC93C' }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true"><path fill={fill} stroke="#1E1B3A" strokeWidth="1.5" strokeLinejoin="round" d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" /></svg>
}

const NAV_ICONS = {
  feed: <path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z M9 8h5 M9 12h5" />,
  saved: <path d="M6 3h12v18l-6-4-6 4z" />,
  circles: <g><circle cx="8" cy="9" r="3.5" /><circle cx="16" cy="9" r="3.5" /><path d="M2 20c1-4 4-5 6-5s5 1 6 5 M12 20c1-4 2-5 4-5s5 1 6 5" /></g>,
  challenge: <path d="M7 4h10v4a5 5 0 0 1-10 0z M7 6H4a3 3 0 0 0 3 4 M17 6h3a3 3 0 0 1-3 4 M12 13v4 M8 21h8" />,
  me: <g><circle cx="12" cy="8" r="4" /><path d="M4 21c1-5 5-7 8-7s7 2 8 7" /></g>,
}

/* ---------------- effects ---------------- */
function Confetti({ run }) {
  const pieces = useMemo(() => Array.from({ length: 46 }, (_, i) => ({
    left: Math.random() * 100, x: (Math.random() - 0.5) * 220, r: (Math.random() * 720 - 360) + 'deg',
    d: (1.2 + Math.random() * 1.1) + 's', c: ['#FF6B6B', '#FFC93C', '#3DDC97', '#4CC9F0', '#7B5CFF', '#FF8FB1'][i % 6], delay: Math.random() * 0.25,
  })), [run])
  if (!run) return null
  return pieces.map((p, i) => (
    <span key={run + '-' + i} className="confetti" style={{ left: p.left + 'vw', background: p.c, '--x': p.x + 'px', '--r': p.r, '--d': p.d, animationDelay: p.delay + 's' }} />
  ))
}

/* ---------------- app ---------------- */
export default function App() {
  const [s, setS] = useState(loadState)
  const [tab, setTab] = useState('feed')
  const [reading, setReading] = useState(null)
  const [circleBook, setCircleBook] = useState(null)
  const [match, setMatch] = useState(null)
  const [confetti, setConfetti] = useState(0)
  const [uid, setUid] = useState(null)
  const [extra, setExtra] = useState([])
  const [bump, setBump] = useState(0)
  const pointsRef = useRef(null)
  const L = t(s.lang)
  const dir = LANGS.find((l) => l.id === s.lang)?.dir || 'ltr'
  const reduced = s.reduceMotion || prefersReduced()

  useEffect(() => { saveState(s) }, [s])
  useEffect(() => { document.documentElement.lang = s.lang; document.documentElement.dir = dir }, [s.lang, dir])
  useEffect(() => {
    if (!LIVE || !s.onboarded) return
    liveInit(s).then(setUid).catch((e) => console.warn('Supabase', e))
  }, [s.onboarded])

  const update = useCallback((fn) => setS((prev) => ({ ...prev, ...fn(prev) })), [])
  const allBooks = useMemo(() => [...BOOKS, ...extra.filter((b) => !BOOKS.some((x) => x.id === b.id))], [extra])
  const bookById = useCallback((id) => allBooks.find((b) => b.id === id), [allBooks])

  // Stars fly from where points were earned into the points counter.
  const flyStars = useCallback((from, n) => {
    const target = pointsRef.current?.getBoundingClientRect()
    if (!target || reduced) { setBump((b) => b + 1); return }
    const count = Math.min(6, Math.max(2, n / 2))
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div')
      el.className = 'star-fly'
      el.innerHTML = '<svg viewBox="0 0 24 24"><path fill="#FFC93C" stroke="#1E1B3A" stroke-width="1.5" d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>'
      const sx = (from?.x ?? innerWidth / 2) + (Math.random() - 0.5) * 60
      const sy = (from?.y ?? innerHeight / 2) + (Math.random() - 0.5) * 40
      el.style.left = sx + 'px'; el.style.top = sy + 'px'
      document.body.appendChild(el)
      setTimeout(() => {
        el.style.transform = `translate(${target.left + target.width / 2 - sx - 14}px, ${target.top + target.height / 2 - sy - 14}px) scale(.6) rotate(200deg)`
      }, 30 + i * 70)
      setTimeout(() => { el.remove(); if (i === count - 1) setBump((b) => b + 1) }, 900 + i * 70)
    }
  }, [reduced])

  const addPoints = useCallback((n, from, extraFields = {}) => {
    setS((prev) => {
      const next = { ...prev, ...extraFields, points: prev.points + n }
      livePoints(uid, next.points)
      return next
    })
    flyStars(from, n)
  }, [uid, flyStars])

  const saveBook = useCallback(async (book) => {
    update((p) => ({ saved: p.saved.includes(book.id) ? p.saved : [...p.saved, book.id], swipes: p.swipes + 1 }))
    liveSave(uid, book.id, true)
    let others = sampleReaders(book.id)
    if (LIVE) { try { others = Math.max(0, (await liveReaders(book.id)) - 1) } catch { /* keep sample */ } }
    if (others > 0) {
      setMatch({ book, others })
      if (!reduced) setConfetti((c) => c + 1)
    }
  }, [uid, reduced, update])

  const openReader = (book) => { setReading(book.id); update((p) => ({ saved: p.saved.includes(book.id) ? p.saved : [...p.saved, book.id] })) }

  if (!s.onboarded) return <Onboarding s={s} update={update} L={L} dir={dir} />

  const readingBook = reading && bookById(reading)

  return (
    <div dir={dir} className={`min-h-full flex flex-col max-w-[560px] mx-auto ${s.reduceMotion ? 'no-motion' : ''}`}>
      <header className="flex items-center justify-between px-4 pt-3 pb-2">
        <h1 className="text-[26px] font-extrabold leading-none text-ink">{L.appName}</h1>
        <div ref={pointsRef} key={bump} className={`flex items-center gap-1 bg-white rounded-full ps-2 pe-3 py-1 shadow border-2 border-ink ${bump ? 'pulse' : ''}`} aria-live="polite">
          <StarIcon className="w-6 h-6" />
          <span className="font-extrabold text-lg">{s.points}</span>
          <span className="text-sm text-ink/70">{L.points}</span>
        </div>
      </header>

      <main className="flex-1 px-4 pb-28">
        {readingBook ? (
          <Reader book={readingBook} s={s} update={update} L={L} dir={dir} reduced={reduced}
            onClose={() => setReading(null)} addPoints={addPoints}
            onShare={() => { setReading(null); setCircleBook(readingBook.id); setTab('circles') }} />
        ) : tab === 'feed' ? (
          <Feed s={s} update={update} L={L} books={allBooks} onSave={saveBook} onRead={openReader}
            goSaved={() => setTab('saved')} setExtra={setExtra} reduced={reduced} />
        ) : tab === 'saved' ? (
          <Saved s={s} L={L} bookById={bookById} onRead={openReader} onCircle={(id) => { setCircleBook(id); setTab('circles') }} />
        ) : tab === 'circles' ? (
          <Circles s={s} update={update} L={L} uid={uid} bookById={bookById} active={circleBook} setActive={setCircleBook} addPoints={addPoints} />
        ) : tab === 'challenge' ? (
          <Challenge s={s} L={L} />
        ) : (
          <Me s={s} update={update} L={L} />
        )}
      </main>

      {!readingBook && (
        <nav className="fixed bottom-0 inset-x-0 z-30 bg-white border-t-4 border-ink" aria-label="Main">
          <div className="max-w-[560px] mx-auto grid grid-cols-5">
            {['feed', 'saved', 'circles', 'challenge', 'me'].map((k) => (
              <button key={k} onClick={() => setTab(k)} aria-current={tab === k ? 'page' : undefined}
                className={`btn-pop flex flex-col items-center gap-0.5 py-2 min-h-[64px] text-[13px] font-bold ${tab === k ? 'text-grape' : 'text-ink/70'}`}>
                <span className={`rounded-full px-3 py-1 ${tab === k ? 'bg-grape/15' : ''}`}>
                  <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{NAV_ICONS[k]}</svg>
                </span>
                {L[k]}
              </button>
            ))}
          </div>
        </nav>
      )}

      {match && (
        <div className="fixed inset-0 z-50 bg-ink/60 flex items-center justify-center p-6" role="dialog" aria-modal="true" aria-labelledby="matchT">
          <div className="pop-in bg-white rounded-[32px] border-4 border-ink p-6 text-center w-full max-w-sm">
            <div className={reduced ? '' : 'hop'}><Buddy size={130} /></div>
            <h2 id="matchT" className="text-[34px] font-extrabold leading-tight text-coral">{L.matchTitle}</h2>
            <p className="font-bold text-lg mt-1">{L.readersHere(match.others)}</p>
            <p className="text-ink/80 mt-1">{L.matchSub(match.others)}</p>
            <div className="grid gap-3 mt-5">
              <button className="btn-pop min-h-[56px] rounded-full bg-grape text-white text-xl font-extrabold border-4 border-ink"
                onClick={() => { setCircleBook(match.book.id); setTab('circles'); setMatch(null) }}>{L.goCircle}</button>
              <button className="btn-pop min-h-[48px] rounded-full bg-cream font-bold border-2 border-ink" onClick={() => setMatch(null)}>{L.later}</button>
            </div>
            {!LIVE && <p className="text-[13px] text-ink/60 mt-3">{L.sample}</p>}
          </div>
        </div>
      )}
      <Confetti run={confetti} />
    </div>
  )
}

/* ---------------- onboarding ---------------- */
function Onboarding({ s, update, L, dir }) {
  const [topics, setTopics] = useState(s.topics.length ? s.topics : [])
  const [name, setName] = useState(s.name)
  const toggle = (k) => setTopics((ts) => ts.includes(k) ? ts.filter((x) => x !== k) : [...ts, k])
  return (
    <div dir={dir} className="min-h-full max-w-[560px] mx-auto px-5 py-6 flex flex-col gap-5">
      <div className="flex gap-2 justify-end">
        {LANGS.map((l) => (
          <button key={l.id} onClick={() => update(() => ({ lang: l.id }))}
            className={`btn-pop rounded-full px-4 min-h-[44px] font-bold border-2 border-ink ${s.lang === l.id ? 'bg-ink text-white' : 'bg-white'}`}>{l.label}</button>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <div className="wobble shrink-0"><Buddy size={96} /></div>
        <div>
          <h1 className="text-[40px] font-extrabold leading-[1.05]">{L.welcome}</h1>
          <p className="text-lg">{L.welcomeSub}</p>
        </div>
      </div>
      <label className="grid gap-1 font-bold">
        {L.yourName}
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={L.namePh} maxLength={24}
          className="min-h-[52px] rounded-2xl border-4 border-ink px-4 font-normal bg-white" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        {TOPICS.map((k) => {
          const on = topics.includes(k)
          const st = TOPIC_STYLE[k]
          return (
            <button key={k} onClick={() => toggle(k)} aria-pressed={on}
              className={`btn-pop rounded-3xl border-4 p-3 min-h-[112px] flex flex-col items-center justify-center gap-1 font-extrabold text-lg leading-tight transition-colors ${on ? 'border-ink' : 'border-transparent opacity-80'}`}
              style={{ background: st.bg, color: st.ink }}>
              <svg viewBox="0 0 100 100" className={`w-12 h-12 ${on ? 'pop-in' : ''}`}><TopicShape shape={st.shape} color={st.ink} /></svg>
              {L.topics[k]}
              {on && <span className="text-sm">✓</span>}
            </button>
          )
        })}
      </div>
      <button disabled={!topics.length}
        onClick={() => update(() => ({ topics, name: name.trim() || 'Reader', onboarded: true }))}
        className="btn-pop min-h-[60px] rounded-full bg-coral text-white text-2xl font-extrabold border-4 border-ink disabled:opacity-40">
        {topics.length ? L.start : L.pickAtLeast}
      </button>
      <p className="text-sm text-ink/70 text-center">{L.freeNote}</p>
    </div>
  )
}

/* ---------------- swipe feed ---------------- */
function mixFeed(books, topics, exclude) {
  const groups = topics.map((tp) => books.filter((b) => b.topic === tp && !exclude.includes(b.id)))
  const out = []
  for (let i = 0; groups.some((g) => g[i]); i++) groups.forEach((g) => g[i] && out.push(g[i]))
  return out
}

function Feed({ s, update, L, books, onSave, onRead, goSaved, setExtra, reduced }) {
  const queue = useMemo(() => mixFeed(books, s.topics, [...s.saved, ...s.skipped]), [books, s.topics, s.saved, s.skipped])
  const [breakAt, setBreakAt] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const showBreak = s.swipes > 0 && s.swipes % SWIPES_BEFORE_BREAK === 0 && breakAt !== s.swipes

  const findMore = async () => {
    if (!ONLINE) { setErr(L.findMoreOff); return }
    setBusy(true); setErr('')
    try {
      const lists = await Promise.all(s.topics.map((tp) => searchGutendex(tp)))
      setExtra((prev) => [...prev, ...lists.flat()])
    } catch { setErr(L.loadFailed) }
    setBusy(false)
  }

  if (showBreak) {
    return (
      <div className="card-in mt-4 rounded-[32px] bg-leaf border-4 border-ink p-6 text-center flex flex-col items-center gap-3 min-h-[60vh] justify-center">
        <div className={reduced ? '' : 'wobble'}><Buddy size={120} /></div>
        <h2 className="text-[36px] font-extrabold leading-tight">{L.timeToRead}</h2>
        <p className="text-lg max-w-xs">{L.timeToReadSub}</p>
        <button onClick={goSaved} className="btn-pop min-h-[56px] w-full rounded-full bg-ink text-white text-xl font-extrabold">{L.openSaved}</button>
        <button onClick={() => setBreakAt(s.swipes)} className="btn-pop min-h-[48px] w-full rounded-full bg-white font-bold border-2 border-ink">{L.keepSwiping}</button>
      </div>
    )
  }

  const book = queue[0]
  if (!book) {
    return (
      <div className="mt-6 text-center grid gap-4 justify-items-center">
        <Buddy size={110} />
        <p className="text-lg">{L.feedDone}</p>
        <button onClick={findMore} disabled={busy} className="btn-pop min-h-[56px] px-6 rounded-full bg-grape text-white text-lg font-extrabold border-4 border-ink">{busy ? L.loading : L.findMore}</button>
        <button onClick={() => update(() => ({ skipped: [] }))} className="btn-pop min-h-[48px] px-6 rounded-full bg-white font-bold border-2 border-ink">↺ {L.skip}</button>
        {err && <p className="text-coral font-bold">{err}</p>}
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-center text-[15px] text-ink/70">{L.hint}</p>
      <SwipeCard key={book.id} book={book} L={L} reduced={reduced}
        onSave={() => onSave(book)}
        onSkip={() => update((p) => ({ skipped: [...p.skipped, book.id], swipes: p.swipes + 1 }))}
        onRead={() => { update((p) => ({ swipes: p.swipes + 1 })); onRead(book) }} />
      {queue[1] && <p className="text-center text-sm text-ink/60">+{queue.length - 1}</p>}
    </div>
  )
}

function SwipeCard({ book, L, onSave, onSkip, onRead, reduced }) {
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [mode, setMode] = useState('in') // in | drag | spring | fly
  const start = useRef(null)
  const others = sampleReaders(book.id)
  const st = TOPIC_STYLE[book.topic]

  const fly = (dirn) => {
    const go = { right: [innerWidth, -40], left: [-innerWidth, -40], up: [0, -innerHeight] }[dirn]
    const act = { right: onSave, left: onSkip, up: onRead }[dirn]
    if (reduced) { act(); return }
    setMode('fly'); setPos({ x: go[0], y: go[1] })
    setTimeout(act, 300)
  }
  const down = (e) => { start.current = { x: e.clientX, y: e.clientY }; setMode('drag'); e.currentTarget.setPointerCapture?.(e.pointerId) }
  const move = (e) => { if (mode === 'drag' && start.current) setPos({ x: e.clientX - start.current.x, y: e.clientY - start.current.y }) }
  const up = () => {
    if (mode !== 'drag') return
    start.current = null
    if (pos.x > 110) fly('right')
    else if (pos.x < -110) fly('left')
    else if (pos.y < -120) fly('up')
    else { setMode('spring'); setPos({ x: 0, y: 0 }) }
  }
  useEffect(() => {
    const k = (e) => {
      if (e.target.closest?.('input,textarea')) return
      if (e.key === 'ArrowRight') fly('right'); else if (e.key === 'ArrowLeft') fly('left'); else if (e.key === 'ArrowUp') fly('up')
    }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  })
  const rot = pos.x / 14
  const hintSave = Math.max(0, Math.min(1, pos.x / 110))
  const hintSkip = Math.max(0, Math.min(1, -pos.x / 110))
  const hintRead = Math.max(0, Math.min(1, -pos.y / 120))

  return (
    <div className="flex flex-col gap-4">
      <div
        className={`relative touch-none select-none rounded-[32px] border-4 border-ink p-4 shadow-[0_10px_0_#1E1B3A] cursor-grab ${mode === 'in' ? 'card-in' : mode === 'spring' ? 'card-spring' : mode === 'fly' ? 'card-fly' : ''}`}
        style={{ background: st.bg, color: st.ink, transform: `translate(${pos.x}px, ${pos.y}px) rotate(${rot}deg)`, opacity: mode === 'fly' ? 0 : 1 }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onAnimationEnd={() => mode === 'in' && setMode('idle')}>
        <span className="absolute top-5 start-5 z-10 rounded-xl border-4 border-leaf bg-white text-[#0B3B2A] px-3 font-extrabold text-xl rotate-[-12deg]" style={{ opacity: hintSave }}>{L.save}</span>
        <span className="absolute top-5 end-5 z-10 rounded-xl border-4 border-coral bg-white text-coral px-3 font-extrabold text-xl rotate-[12deg]" style={{ opacity: hintSkip }}>{L.skip}</span>
        <span className="absolute top-2 inset-x-0 mx-auto w-fit z-10 rounded-xl border-4 border-grape bg-white text-grape px-3 font-extrabold text-xl" style={{ opacity: hintRead }}>{L.read}</span>
        <div className="flex gap-4 items-start">
          <div className="w-[38%] aspect-[200/280] shrink-0 pointer-events-none"><Cover book={book} big /></div>
          <div className="flex-1 grid gap-2">
            <span className="w-fit rounded-full bg-white/85 px-3 py-0.5 text-sm font-bold text-ink">{L.topics[book.topic]}</span>
            <h2 className="text-[26px] font-extrabold leading-[1.05]">{book.title}</h2>
            <p className="text-[15px] font-semibold opacity-85">{L.by} {book.author}</p>
          </div>
        </div>
        <p className="mt-4 text-[17px] leading-snug bg-white/80 text-ink rounded-2xl p-3">{book.hook}</p>
        <p className="mt-3 flex items-center gap-2 text-[15px] font-bold">
          <span className="flex -space-x-2 rtl:space-x-reverse">{sampleMembers(book.id).slice(0, 3).map((n) => (
            <span key={n} className="w-7 h-7 rounded-full bg-white border-2 border-ink text-ink text-xs grid place-items-center">{n[0]}</span>
          ))}</span>
          {L.othersReading(others)}
        </p>
      </div>
      <div className="flex justify-center gap-4">
        <button onClick={() => fly('left')} aria-label={L.skip} className="btn-pop w-[72px] h-[72px] rounded-full bg-white border-4 border-ink text-coral text-3xl font-extrabold shadow-[0_5px_0_#1E1B3A]">✕</button>
        <button onClick={() => fly('up')} aria-label={L.read} className="btn-pop h-[72px] px-6 rounded-full bg-grape border-4 border-ink text-white text-xl font-extrabold shadow-[0_5px_0_#1E1B3A]">↑ {L.read}</button>
        <button onClick={() => fly('right')} aria-label={L.save} className="btn-pop w-[72px] h-[72px] rounded-full bg-white border-4 border-ink text-coral text-3xl shadow-[0_5px_0_#1E1B3A]">♥</button>
      </div>
    </div>
  )
}

/* ---------------- saved books ---------------- */
function Saved({ s, L, bookById, onRead, onCircle }) {
  const books = s.saved.map(bookById).filter(Boolean)
  if (!books.length) return <div className="mt-8 grid justify-items-center gap-3 text-center"><Buddy size={100} mood="calm" /><p className="text-lg">{L.emptySaved}</p></div>
  return (
    <div className="grid gap-3 mt-2">
      <h2 className="text-[30px] font-extrabold">{L.saved}</h2>
      {books.map((b) => {
        const pg = s.progress[b.id]
        const total = Math.max(1, paginate(b.opening).length)
        const pct = pg ? Math.min(100, Math.round(((pg.max ?? pg.page) + 1) / (pg.total || total) * 100)) : 0
        return (
          <div key={b.id} className="flex gap-3 items-center bg-white rounded-3xl border-4 border-ink p-3">
            <div className="w-16 aspect-[200/280] shrink-0"><Cover book={b} /></div>
            <div className="flex-1 grid gap-1">
              <h3 className="font-extrabold text-lg leading-tight">{b.title}</h3>
              <div className="h-3 rounded-full bg-cream border-2 border-ink overflow-hidden"><div className="h-full bg-leaf" style={{ width: pct + '%' }} /></div>
              <div className="flex gap-2 flex-wrap">
                <button onClick={() => onRead(b)} className="btn-pop min-h-[44px] px-4 rounded-full bg-grape text-white font-bold">{pg ? L.continue : L.startReading}</button>
                <button onClick={() => onCircle(b.id)} className="btn-pop min-h-[44px] px-4 rounded-full bg-sun font-bold border-2 border-ink">{L.circleTitle}</button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ---------------- reader ---------------- */
function Reader({ book, s, update, L, onClose, addPoints, onShare, reduced }) {
  const [paras, setParas] = useState(book.opening)
  const [full, setFull] = useState(false)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')
  const pages = useMemo(() => paginate(paras.length ? paras : [book.hook]), [paras, book.hook])
  const saved = s.progress[book.id]
  const [page, setPage] = useState(Math.min(saved?.page || 0, pages.length - 1))
  const [anim, setAnim] = useState('')
  const isLast = page >= pages.length - 1
  const pts = useRef(null)

  const go = (d, e) => {
    const np = page + d
    if (np < 0 || np > pages.length - 1) return
    setAnim(reduced ? '' : d > 0 ? 'page-next' : 'page-prev')
    setPage(np)
    const prevMax = saved?.max ?? 0
    const isNew = d > 0 && np > prevMax
    update((p) => ({ progress: { ...p.progress, [book.id]: { page: np, max: Math.max(np, p.progress[book.id]?.max ?? 0), total: pages.length, full } }, readTopics: p.readTopics.includes(book.topic) ? p.readTopics : [...p.readTopics, book.topic] }))
    if (isNew) {
      const r = e?.currentTarget?.getBoundingClientRect()
      addPoints(PER_PAGE_POINTS, r ? { x: r.left + r.width / 2, y: r.top } : null, {})
      update((p) => ({ pagesRead: p.pagesRead + 1 }))
    }
  }

  // first page counts too
  useEffect(() => {
    if (!saved) {
      update((p) => ({ pagesRead: p.pagesRead + 1, progress: { ...p.progress, [book.id]: { page: 0, max: 0, total: pages.length } }, readTopics: p.readTopics.includes(book.topic) ? p.readTopics : [...p.readTopics, book.topic] }))
      addPoints(PER_PAGE_POINTS, null)
    }
  }, [])

  useEffect(() => {
    const k = (e) => { if (e.key === 'ArrowRight') go(document.dir === 'rtl' ? -1 : 1); if (e.key === 'ArrowLeft') go(document.dir === 'rtl' ? 1 : -1) }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  })

  const loadFull = async () => {
    setLoading(true); setErr('')
    try { const p = await loadFullText(book); setParas(p); setFull(true) } catch { setErr(L.loadFailed) }
    setLoading(false)
  }

  return (
    <div className="flex flex-col gap-3 mt-1" ref={pts}>
      <div className="flex items-center gap-2">
        <button onClick={onClose} aria-label={L.prev} className="btn-pop w-12 h-12 rounded-full bg-white border-4 border-ink font-extrabold text-xl">✕</button>
        <div className="flex-1">
          <h2 className="font-extrabold text-xl leading-tight">{book.title}</h2>
          <p className="text-sm text-ink/70">{book.author}</p>
        </div>
      </div>
      <div className="h-3 rounded-full bg-white border-2 border-ink overflow-hidden"><div className="h-full bg-sun transition-all" style={{ width: ((page + 1) / pages.length * 100) + '%' }} /></div>
      <article key={page} dir="ltr" lang="en" onAnimationEnd={() => setAnim('')}
        className={`${anim} bg-white rounded-[28px] border-4 border-ink p-5 min-h-[52vh] shadow-[0_8px_0_#1E1B3A] text-[19px] leading-[1.65] font-[Georgia,serif]`}>
        {pages[page].map((p, i) => <p key={i} className="mb-4">{p}</p>)}
        {isLast && (
          <div className="mt-4 rounded-2xl bg-cream p-4 grid gap-2 font-kid">
            <div className="flex items-center gap-3"><Buddy size={64} /><p className="font-extrabold text-lg">{full ? '★' : L.endOfPreview}</p></div>
            {!full && ONLINE && <button onClick={loadFull} disabled={loading} className="btn-pop min-h-[48px] rounded-full bg-sky font-bold border-2 border-ink">{loading ? L.loading : L.loadFull}</button>}
            {!full && <a href={`https://www.gutenberg.org/ebooks/${book.id}`} target="_blank" rel="noopener" className="btn-pop min-h-[48px] rounded-full bg-white font-bold border-2 border-ink grid place-items-center text-center px-3">{L.fullFree}</a>}
            {err && <p className="text-coral font-bold">{err}</p>}
            <button onClick={onShare} className="btn-pop min-h-[52px] rounded-full bg-coral text-white text-lg font-extrabold border-4 border-ink">{L.shareTakeaway} (+{TAKEAWAY_POINTS})</button>
          </div>
        )}
      </article>
      <div className="flex items-center justify-between gap-3">
        <button onClick={(e) => go(-1, e)} disabled={page === 0} className="btn-pop min-h-[56px] px-5 rounded-full bg-white border-4 border-ink font-extrabold disabled:opacity-40">{L.prev}</button>
        <span className="font-bold">{L.page} {page + 1} {L.of} {pages.length}</span>
        <button onClick={(e) => go(1, e)} disabled={isLast} className="btn-pop min-h-[56px] px-5 rounded-full bg-grape text-white border-4 border-ink font-extrabold disabled:opacity-40">{L.next} <span className="text-sun">+{PER_PAGE_POINTS}</span></button>
      </div>
    </div>
  )
}

/* ---------------- reading circles ---------------- */
function Circles({ s, update, L, uid, bookById, active, setActive, addPoints }) {
  const books = s.saved.map(bookById).filter(Boolean)
  const book = active && bookById(active)
  if (!book) {
    if (!books.length) return <div className="mt-8 grid justify-items-center gap-3 text-center"><Buddy size={100} mood="calm" /><p className="text-lg">{L.circleEmpty}</p></div>
    return (
      <div className="grid gap-3 mt-2">
        <h2 className="text-[30px] font-extrabold">{L.circles}</h2>
        {books.map((b) => (
          <button key={b.id} onClick={() => setActive(b.id)} className="btn-pop text-start flex gap-3 items-center bg-white rounded-3xl border-4 border-ink p-3">
            <div className="w-14 aspect-[200/280] shrink-0"><Cover book={b} /></div>
            <div className="flex-1">
              <h3 className="font-extrabold text-lg leading-tight">{b.title}</h3>
              <p className="text-[15px]">{L.readersHere(sampleReaders(b.id))}</p>
            </div>
          </button>
        ))}
      </div>
    )
  }
  return <CircleRoom key={book.id} book={book} s={s} update={update} L={L} uid={uid} back={() => setActive(null)} addPoints={addPoints} />
}

function CircleRoom({ book, s, update, L, uid, back, addPoints }) {
  const [kind, setKind] = useState('learned')
  const [text, setText] = useState('')
  const [live, setLive] = useState(null)
  const isGuide = s.role === 'guide'
  const members = sampleMembers(book.id)

  const refresh = useCallback(() => { if (LIVE) livePosts(book.id).then(setLive).catch(() => setLive([])) }, [book.id])
  useEffect(refresh, [refresh])

  const mine = (s.posts[book.id] || [])
  const posts = (LIVE ? (live || []) : [...mine, ...samplePosts(book.id)])
    .map((p) => ({ ...p, pinned: LIVE ? p.pinned : !!s.pins[p.id] }))
    .sort((a, b) => (b.pinned - a.pinned) || (b.ts - a.ts))

  const submit = async (e) => {
    e.preventDefault()
    const body = text.trim()
    if (!body) return
    const post = { id: 'm-' + Date.now(), name: s.name, role: s.role, kind: isGuide && kind === 'question' ? 'answer' : kind, body, ts: Date.now(), mine: true }
    setText('')
    if (LIVE) { await livePost(uid, book.id, post); refresh() }
    else update((p) => ({ posts: { ...p.posts, [book.id]: [post, ...(p.posts[book.id] || [])] } }))
    if (kind !== 'question') {
      const r = e.currentTarget.getBoundingClientRect()
      addPoints(TAKEAWAY_POINTS, { x: r.left + r.width / 2, y: r.top }, {})
      update((p) => ({ takeaways: p.takeaways + 1 }))
    }
  }
  const pin = async (p) => {
    if (LIVE) { await livePin(p.id, !p.pinned); refresh() }
    else update((st) => ({ pins: { ...st.pins, [p.id]: !st.pins[p.id] } }))
  }
  const KIND_STYLE = { learned: 'bg-leaf', opinion: 'bg-sky', question: 'bg-sun', answer: 'bg-[#FF8FB1]' }
  const kindLabel = { learned: L.learned, opinion: L.opinion, question: L.askGuide, answer: L.guide }

  return (
    <div className="grid gap-3 mt-1">
      <div className="flex items-center gap-3">
        <button onClick={back} aria-label={L.prev} className="btn-pop w-12 h-12 rounded-full bg-white border-4 border-ink font-extrabold text-xl">←</button>
        <div className="w-12 aspect-[200/280]"><Cover book={book} /></div>
        <div className="flex-1">
          <p className="text-sm font-bold text-grape">{L.circleTitle}</p>
          <h2 className="font-extrabold text-xl leading-tight">{book.title}</h2>
        </div>
      </div>
      <div className="rounded-3xl bg-sun border-4 border-ink p-3 flex items-center gap-3">
        <div className="flex -space-x-2 rtl:space-x-reverse">
          {[s.name, ...members].slice(0, 5).map((n, i) => <span key={i} className="w-9 h-9 rounded-full bg-white border-2 border-ink grid place-items-center font-extrabold">{(n || '?')[0]}</span>)}
        </div>
        <p className="font-bold leading-tight">{L.readersHere(LIVE ? Math.max(0, posts.length) : members.length)}</p>
      </div>

      <form onSubmit={submit} className="bg-white rounded-3xl border-4 border-ink p-3 grid gap-2">
        <div className="flex gap-2 flex-wrap" role="radiogroup">
          {(isGuide ? ['learned', 'opinion', 'question'] : ['learned', 'opinion', 'question']).map((k) => (
            <button type="button" key={k} role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
              className={`btn-pop min-h-[44px] px-3 rounded-full font-bold border-2 border-ink ${kind === k ? KIND_STYLE[k] : 'bg-white'}`}>
              {k === 'question' && isGuide ? L.guide : kindLabel[k]}
            </button>
          ))}
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder={L.postPh} maxLength={500}
          className="rounded-2xl border-2 border-ink p-3 bg-cream" />
        <button className="btn-pop min-h-[52px] rounded-full bg-coral text-white text-lg font-extrabold border-4 border-ink">
          {L.post}{kind !== 'question' && <span className="text-sun"> +{TAKEAWAY_POINTS}</span>}
        </button>
      </form>

      {posts.map((p) => (
        <div key={p.id} className={`rounded-3xl border-4 p-3 bg-white ${p.pinned ? 'border-grape' : 'border-ink'}`}>
          {p.pinned && <p className="text-sm font-extrabold text-grape mb-1">{L.pinned}</p>}
          <div className="flex items-center gap-2 mb-1">
            <span className="w-8 h-8 rounded-full bg-cream border-2 border-ink grid place-items-center font-extrabold">{(p.name || '?')[0]}</span>
            <span className="font-extrabold">{p.mine ? `${p.name} (${L.you})` : p.name}</span>
            {p.role === 'guide' && <span className="rounded-full bg-grape text-white text-xs px-2 py-0.5 font-bold">{L.guide}</span>}
            <span className={`ms-auto rounded-full text-xs px-2 py-0.5 font-bold border border-ink ${KIND_STYLE[p.kind] || 'bg-white'}`}>{kindLabel[p.kind]}</span>
          </div>
          <p className="text-[16px]">{p.body}</p>
          {isGuide && <button onClick={() => pin(p)} className="btn-pop mt-2 min-h-[40px] px-3 rounded-full bg-cream border-2 border-ink text-sm font-bold">{p.pinned ? L.unpin : L.pin}</button>}
        </div>
      ))}
      {!LIVE && <p className="text-[13px] text-ink/60">{L.demoNote}</p>}
    </div>
  )
}

/* ---------------- challenge ---------------- */
const BADGES = [
  { id: 'first', test: (s) => s.pagesRead >= 1, c: '#4CC9F0' },
  { id: 'ten', test: (s) => s.pagesRead >= 10, c: '#3DDC97' },
  { id: 'fifty', test: (s) => s.pagesRead >= 50, c: '#7B5CFF' },
  { id: 'saver', test: (s) => s.saved.length >= 5, c: '#FF6B6B' },
  { id: 'sharer', test: (s) => s.takeaways >= 1, c: '#FFC93C' },
  { id: 'explorer', test: (s) => TOPICS.every((tp) => s.readTopics.includes(tp)), c: '#FF8FB1' },
]

function Challenge({ s, L }) {
  const [board, setBoard] = useState(null)
  useEffect(() => { if (LIVE) liveBoard().then(setBoard).catch(() => setBoard([])) }, [])
  const rows = (LIVE ? (board || []) : [...SAMPLE_BOARD, { name: s.name, points: s.points, me: true }])
    .map((r) => ({ ...r, me: r.me || (LIVE && r.name === s.name) }))
    .sort((a, b) => b.points - a.points)
  const max = Math.max(1, ...rows.map((r) => r.points))
  return (
    <div className="grid gap-4 mt-2">
      <div className="grid grid-cols-3 gap-2">
        {[[s.pagesRead, L.pagesRead, 'bg-sky'], [s.saved.length, L.booksSaved, 'bg-sun'], [s.takeaways, L.takeaways, 'bg-leaf']].map(([n, l, c]) => (
          <div key={l} className={`${c} rounded-3xl border-4 border-ink p-3 text-center`}>
            <div className="text-[34px] font-extrabold leading-none">{n}</div>
            <div className="text-sm font-bold leading-tight">{l}</div>
          </div>
        ))}
      </div>
      <section className="bg-white rounded-3xl border-4 border-ink p-4 grid gap-2">
        <h2 className="text-2xl font-extrabold">{L.weekBoard}</h2>
        {rows.map((r, i) => (
          <div key={r.name + i} className="grid grid-cols-[28px_minmax(0,6em)_minmax(0,1fr)_auto] items-center gap-2">
            <span className="font-extrabold text-lg">{i + 1}</span>
            <span className={`font-bold truncate ${r.me ? 'text-grape' : ''}`}>{r.name}{r.me ? ` (${L.you})` : ''}</span>
            <div className="h-5 rounded-full bg-cream border-2 border-ink overflow-hidden"><div className={`h-full ${r.me ? 'bg-grape' : 'bg-coral'}`} style={{ width: (r.points / max * 100) + '%' }} /></div>
            <span className="font-extrabold flex items-center gap-1"><StarIcon className="w-4 h-4" />{r.points}</span>
          </div>
        ))}
        {!LIVE && <p className="text-[13px] text-ink/60">{L.sample}</p>}
        <p className="text-sm text-ink/80">{L.howPoints}</p>
      </section>
      <section className="grid gap-2">
        <h2 className="text-2xl font-extrabold">{L.badges}</h2>
        <div className="grid grid-cols-3 gap-3">
          {BADGES.map((b) => {
            const on = b.test(s)
            return (
              <div key={b.id} className={`rounded-3xl border-4 border-ink p-3 text-center bg-white ${on ? 'pop-in' : 'opacity-45 grayscale'}`}>
                <svg viewBox="0 0 60 60" className="w-14 h-14 mx-auto"><circle cx="30" cy="30" r="26" fill={b.c} stroke="#1E1B3A" strokeWidth="3" /><path d="M30 14l4.6 9.6 10.4 1.3-7.7 7.1 2 10.3L30 37.2l-9.3 5.1 2-10.3-7.7-7.1 10.4-1.3z" fill="#fff" stroke="#1E1B3A" strokeWidth="2" /></svg>
                <p className="text-sm font-extrabold leading-tight mt-1">{L.badgeNames[b.id]}</p>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

/* ---------------- me ---------------- */
function Me({ s, update, L }) {
  const toggleTopic = (k) => update((p) => {
    const ts = p.topics.includes(k) ? p.topics.filter((x) => x !== k) : [...p.topics, k]
    return { topics: ts.length ? ts : p.topics }
  })
  return (
    <div className="grid gap-4 mt-2">
      <div className="flex items-center gap-3">
        <Buddy size={72} />
        <h2 className="text-[30px] font-extrabold">{s.name}</h2>
      </div>
      <section className="bg-white rounded-3xl border-4 border-ink p-4 grid gap-2">
        <h3 className="font-extrabold text-lg">{L.language}</h3>
        <div className="flex gap-2 flex-wrap">
          {LANGS.map((l) => (
            <button key={l.id} onClick={() => update(() => ({ lang: l.id }))}
              className={`btn-pop rounded-full px-4 min-h-[44px] font-bold border-2 border-ink ${s.lang === l.id ? 'bg-ink text-white' : 'bg-cream'}`}>{l.label}</button>
          ))}
        </div>
      </section>
      <section className="bg-white rounded-3xl border-4 border-ink p-4 grid gap-2">
        <h3 className="font-extrabold text-lg">{L.editTopics}</h3>
        <div className="flex gap-2 flex-wrap">
          {TOPICS.map((k) => (
            <button key={k} onClick={() => toggleTopic(k)} aria-pressed={s.topics.includes(k)}
              className={`btn-pop rounded-full px-4 min-h-[44px] font-bold border-2 ${s.topics.includes(k) ? 'border-ink' : 'border-transparent opacity-60'}`}
              style={{ background: TOPIC_STYLE[k].bg, color: TOPIC_STYLE[k].ink }}>{L.topics[k]}</button>
          ))}
        </div>
      </section>
      <section className="bg-white rounded-3xl border-4 border-ink p-4 grid gap-2">
        <h3 className="font-extrabold text-lg">{L.role}</h3>
        {[['reader', L.reader], ['guide', L.guideRole]].map(([k, l]) => (
          <label key={k} className="flex items-center gap-3 min-h-[44px] font-bold">
            <input type="radio" name="role" checked={s.role === k} onChange={() => update(() => ({ role: k }))} className="w-6 h-6 accent-grape" />{l}
          </label>
        ))}
        <label className="flex items-center gap-3 min-h-[44px] font-bold">
          <input type="checkbox" checked={!!s.reduceMotion} onChange={(e) => update(() => ({ reduceMotion: e.target.checked }))} className="w-6 h-6 accent-grape" />{L.reduce}
        </label>
      </section>
      <p className="text-sm text-ink/70">{LIVE ? L.liveNote : L.demoNote} {L.freeNote}</p>
      <button onClick={() => update(() => ({ ...emptyState(), lang: s.lang }))} className="btn-pop min-h-[48px] rounded-full bg-white border-2 border-ink font-bold">{L.reset}</button>
    </div>
  )
}
