// Data layer. With VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY set, books, circles and
// points are shared through Supabase. Without them the app runs in demo mode: your own
// progress stays in this browser and other readers are clearly marked sample data.
import { createClient } from '@supabase/supabase-js'

const URL = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
export const sb = URL && KEY ? createClient(URL, KEY) : null
export const LIVE = !!sb

const LS = 'swipe-to-read-v1'

export const emptyState = () => ({
  name: '', topics: [], lang: 'en', role: 'reader', onboarded: false,
  saved: [], skipped: [], progress: {}, pagesRead: 0, takeaways: 0, points: 0,
  swipes: 0, week: weekKey(), posts: {}, pins: {}, readTopics: [],
})

export function weekKey(d = new Date()) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7))
  return `${x.getFullYear()}-${x.getMonth() + 1}-${x.getDate()}`
}

export function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(LS))
    if (!s) return emptyState()
    const st = { ...emptyState(), ...s }
    if (st.week !== weekKey()) { st.week = weekKey(); st.points = 0 }
    return st
  } catch { return emptyState() }
}

export function saveState(s) {
  try { localStorage.setItem(LS, JSON.stringify(s)) } catch { /* storage may be unavailable */ }
}

// ---------- sample data for demo mode ----------
const SAMPLE_NAMES = ['Lina', 'Jonas', 'Amira', 'Noah', 'Yusuf', 'Mia', 'Sara', 'Elias', 'Hana', 'Ben']
function hash(n) { let x = n * 2654435761 % 4294967296; return x / 4294967296 }
export function sampleReaders(bookId) {
  return 1 + Math.floor(hash(bookId) * 6)
}
export function sampleMembers(bookId) {
  const n = sampleReaders(bookId)
  return Array.from({ length: n }, (_, i) => SAMPLE_NAMES[(bookId + i * 3) % SAMPLE_NAMES.length])
}
const SAMPLE_POSTS = [
  { kind: 'learned', body: 'The main character changes a lot when someone finally listens to them. I want to be that person for others.' },
  { kind: 'opinion', body: 'The beginning is slow but it gets really good after a few pages. Keep going!' },
  { kind: 'question', body: 'Why do some of the grown-ups in this story act so unfair?' },
]
export function samplePosts(bookId) {
  const members = sampleMembers(bookId)
  return SAMPLE_POSTS.slice(0, Math.min(3, members.length + 1)).map((p, i) => ({
    id: `s-${bookId}-${i}`, name: members[i % members.length], role: 'reader', sample: true, ts: Date.now() - (i + 1) * 3600e3, ...p,
  })).concat(members.length > 1 ? [{
    id: `s-${bookId}-g`, name: 'Ms. Haddad', role: 'guide', sample: true, kind: 'answer', ts: Date.now() - 1800e3,
    body: 'Great question! Writers often show unfair adults so we notice how it feels. What would you have done differently?',
  }] : [])
}
export const SAMPLE_BOARD = [
  { name: 'Amira', points: 64 }, { name: 'Jonas', points: 48 }, { name: 'Lina', points: 36 }, { name: 'Noah', points: 22 }, { name: 'Mia', points: 14 },
]

// ---------- live mode (Supabase) ----------
export async function liveInit(state) {
  if (!sb) return null
  let { data: { session } } = await sb.auth.getSession()
  if (!session) {
    const { data, error } = await sb.auth.signInAnonymously()
    if (error) throw error
    session = data.session
  }
  const uid = session.user.id
  await sb.from('profiles').upsert({ id: uid, name: state.name || 'Reader', role: state.role, week: weekKey(), points: state.points })
  return uid
}

export async function liveSave(uid, bookId, saved) {
  if (!sb || !uid) return
  if (saved) await sb.from('saves').upsert({ user_id: uid, book_id: bookId })
  else await sb.from('saves').delete().match({ user_id: uid, book_id: bookId })
}

export async function liveReaders(bookId) {
  const { count } = await sb.from('saves').select('*', { count: 'exact', head: true }).eq('book_id', bookId)
  return count || 0
}

export async function livePosts(bookId) {
  const { data } = await sb.from('posts').select('*').eq('book_id', bookId).order('created_at', { ascending: false })
  return (data || []).map((p) => ({ id: p.id, name: p.name, role: p.role, kind: p.kind, body: p.body, pinned: p.pinned, ts: Date.parse(p.created_at) }))
}

export async function livePost(uid, bookId, post) {
  await sb.from('posts').insert({ user_id: uid, book_id: bookId, name: post.name, role: post.role, kind: post.kind, body: post.body })
}

export async function livePin(postId, pinned) {
  await sb.from('posts').update({ pinned }).eq('id', postId)
}

export async function livePoints(uid, points) {
  if (!sb || !uid) return
  await sb.from('profiles').update({ points, week: weekKey() }).eq('id', uid)
}

export async function liveBoard() {
  const { data } = await sb.from('profiles').select('name, points').eq('week', weekKey()).order('points', { ascending: false }).limit(10)
  return data || []
}
