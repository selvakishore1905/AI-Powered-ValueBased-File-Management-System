import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// ── Utilities ─────────────────────────────────────────────────────────────────

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

function fmtDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

function fmtPct(sim) { return `${Math.round(sim * 100)}%` }

function simColor(sim) {
  if (sim >= 0.95) return { color: '#ff5252', glow: 'rgba(255,82,82,0.3)' }
  if (sim >= 0.90) return { color: '#ffb400', glow: 'rgba(255,180,0,0.3)' }
  return { color: '#ffb400', glow: 'rgba(255,180,0,0.25)' }
}

// ── Score Badge ───────────────────────────────────────────────────────────────

function ScoreBadge({ score }) {
  if (score === null || score === undefined)
    return <span style={{ fontFamily: "'JetBrains Mono',monospace", color: '#404040' }}>—</span>
  const cls = score > 70 ? 'score-high' : score >= 40 ? 'score-mid' : 'score-low'
  return (
    <span
      className={`${cls} inline-flex items-center justify-center px-2.5 py-0.5 rounded-lg`}
      style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.72rem', fontWeight: 700, minWidth: 36 }}
    >
      {Math.round(score)}
    </span>
  )
}

// ── Stat Card ─────────────────────────────────────────────────────────────────

function StatCard({ label, value, sub, accentColor }) {
  return (
    <div
      className="neum p-5 flex flex-col gap-1 transition-all duration-300 hover:scale-[1.02]"
      style={{
        background: '#1e1e1e',
        borderLeft: `2px solid ${accentColor}33`,
        boxShadow: `6px 6px 14px #0a0a0a, -6px -6px 14px #2a2a2a, inset 0 0 20px ${accentColor}06`,
      }}
    >
      <span
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.62rem',
          fontWeight: 600,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: '#484848',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: "'Orbitron', sans-serif",
          fontSize: '1.5rem',
          fontWeight: 800,
          color: accentColor,
          textShadow: `0 0 16px ${accentColor}44`,
          letterSpacing: '0.04em',
          marginTop: '4px',
        }}
      >
        {value}
      </span>
      {sub && (
        <span
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '0.72rem',
            color: '#484848',
            marginTop: '2px',
          }}
        >
          {sub}
        </span>
      )}
    </div>
  )
}

// ── Section Header ─────────────────────────────────────────────────────────────

function SectionHeader({ icon, title, count, accentColor }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xl">{icon}</span>
      <h2
        style={{
          fontFamily: "'Orbitron', sans-serif",
          fontWeight: 700,
          fontSize: '0.85rem',
          letterSpacing: '0.08em',
          color: '#c0c0c0',
        }}
      >
        {title}
      </h2>
      {count > 0 && (
        <span
          className="neum-sm"
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.65rem',
            color: accentColor,
            padding: '2px 8px',
            textShadow: `0 0 6px ${accentColor}66`,
          }}
        >
          {count}
        </span>
      )}
    </div>
  )
}

// ── Empty Section ──────────────────────────────────────────────────────────────

function EmptySection({ message }) {
  return (
    <div
      className="rounded-2xl py-8 flex flex-col items-center gap-3 text-center"
      style={{
        background: 'rgba(0,229,255,0.02)',
        border: '1px solid rgba(0,229,255,0.08)',
        boxShadow: 'inset 3px 3px 8px #0a0a0a, inset -3px -3px 8px #242424',
      }}
    >
      <svg
        className="w-6 h-6"
        style={{ color: '#00e5ff', filter: 'drop-shadow(0 0 6px rgba(0,229,255,0.5))' }}
        fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p
        style={{
          fontFamily: "'Space Grotesk', sans-serif",
          color: '#00e5ff',
          fontSize: '0.82rem',
          fontWeight: 500,
          textShadow: '0 0 8px rgba(0,229,255,0.4)',
        }}
      >
        {message}
      </p>
    </div>
  )
}

// ── Toast ─────────────────────────────────────────────────────────────────────

function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(onDismiss, 3500)
    return () => clearTimeout(t)
  }, [toast, onDismiss])

  if (!toast) return null
  const isSuccess = toast.type === 'success'
  const color = isSuccess ? '#00e5ff' : '#ff5252'
  const glow  = isSuccess ? 'rgba(0,229,255,0.2)' : 'rgba(255,82,82,0.2)'
  return (
    <div
      className="fixed bottom-24 right-6 z-50 flex items-start gap-3 px-5 py-4 rounded-2xl shadow-2xl max-w-sm animate-slide-up"
      style={{
        background: '#1e1e1e',
        border: `1px solid ${color}33`,
        boxShadow: `6px 6px 14px #0a0a0a, -6px -6px 14px #2a2a2a, 0 0 20px ${glow}`,
        color,
      }}
    >
      <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{isSuccess ? '✓' : '✗'}</span>
      <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.82rem', fontWeight: 500, flex: 1 }}>
        {toast.message}
      </p>
      <button
        onClick={onDismiss}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color, opacity: 0.5, padding: '2px' }}
        onMouseEnter={e => e.currentTarget.style.opacity = '1'}
        onMouseLeave={e => e.currentTarget.style.opacity = '0.5'}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}

// ── Spinner ───────────────────────────────────────────────────────────────────

function Spinner({ size = 5 }) {
  return (
    <svg
      className={`w-${size} h-${size} animate-spin`}
      style={{ color: '#00e5ff' }}
      fill="none" viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  )
}

// ── Neumorphic Button ─────────────────────────────────────────────────────────

function NButton({ id, onClick, disabled, children, accentColor = '#00e5ff', small = false }) {
  const [hover, setHover] = useState(false)
  return (
    <button
      id={id}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        fontFamily: "'Orbitron', sans-serif",
        fontSize: small ? '0.65rem' : '0.72rem',
        fontWeight: 700,
        letterSpacing: '0.1em',
        padding: small ? '6px 14px' : '10px 20px',
        borderRadius: small ? '10px' : '14px',
        background: disabled ? '#1a1a1a' : `rgba(${accentColor === '#00e5ff' ? '0,229,255' : accentColor === '#ff5252' ? '255,82,82' : '180,0,255'}, 0.07)`,
        color: disabled ? '#383838' : accentColor,
        border: `1px solid ${disabled ? '#222' : accentColor + '33'}`,
        boxShadow: disabled
          ? '3px 3px 8px #0a0a0a, -3px -3px 8px #2a2a2a'
          : hover
            ? `5px 5px 12px #080808, -5px -5px 12px #2e2e2e, 0 0 20px ${accentColor}44`
            : `4px 4px 10px #0a0a0a, -4px -4px 10px #282828, 0 0 12px ${accentColor}22`,
        textShadow: disabled ? 'none' : hover ? `0 0 12px ${accentColor}` : `0 0 8px ${accentColor}88`,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.2s ease',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        transform: !disabled && hover ? 'scale(1.03)' : 'scale(1)',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {children}
    </button>
  )
}

// ── Filter Pill ───────────────────────────────────────────────────────────────

function FilterPill({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        fontFamily: "'Space Grotesk', sans-serif",
        fontSize: '0.72rem',
        fontWeight: 600,
        padding: '5px 14px',
        borderRadius: '999px',
        background: active ? 'rgba(0,229,255,0.08)' : '#1a1a1a',
        color: active ? '#00e5ff' : '#505050',
        border: `1px solid ${active ? 'rgba(0,229,255,0.25)' : '#252525'}`,
        boxShadow: active
          ? '3px 3px 7px #0a0a0a, -3px -3px 7px #2a2a2a, 0 0 12px rgba(0,229,255,0.15)'
          : '3px 3px 7px #0a0a0a, -3px -3px 7px #2a2a2a',
        textShadow: active ? '0 0 8px rgba(0,229,255,0.5)' : 'none',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        letterSpacing: '0.04em',
      }}
    >
      {label}
    </button>
  )
}

// ── Sort Icon ─────────────────────────────────────────────────────────────────

function SortIcon({ active, dir }) {
  if (!active) return <span style={{ color: '#303030', marginLeft: 4 }}>↕</span>
  return <span style={{ color: '#00e5ff', marginLeft: 4, textShadow: '0 0 6px rgba(0,229,255,0.6)' }}>{dir === 'asc' ? '↑' : '↓'}</span>
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [allFiles,    setAllFiles]    = useState([])
  const [dupGroups,   setDupGroups]   = useState([])
  const [simPairs,    setSimPairs]    = useState([])
  const [simImages,   setSimImages]   = useState([])
  const [scoredFiles, setScoredFiles] = useState([])
  const [stats,       setStats]       = useState(null)
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState('')
  const [keepChoices, setKeepChoices] = useState({})

  const [isScoring,    setIsScoring]    = useState(false)
  const [isSimulating, setIsSimulating] = useState(false)
  const [toast,        setToast]        = useState(null)

  const [searchQuery,   setSearchQuery]   = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [isSearching,   setIsSearching]   = useState(false)

  const [filter,  setFilter]  = useState('All')
  const [sortBy,  setSortBy]  = useState('score')
  const [sortDir, setSortDir] = useState('asc')

  const [selectedIds, setSelectedIds] = useState(new Set())

  const navigate = useNavigate()

  // ── Fetch all data ────────────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    try {
      const [files, dups, similar, simImgs, scored, statsData] = await Promise.all([
        fetch(`${BACKEND_URL}/files/all`).then(r => r.json()),
        fetch(`${BACKEND_URL}/files/duplicates`).then(r => r.json()),
        fetch(`${BACKEND_URL}/files/similar`).then(r => r.json()),
        fetch(`${BACKEND_URL}/files/similar-images`).then(r => r.json()),
        fetch(`${BACKEND_URL}/files/scored`).then(r => r.json()),
        fetch(`${BACKEND_URL}/files/stats`).then(r => r.json()),
      ])
      setAllFiles(files)
      setDupGroups(dups)
      setSimPairs(similar)
      setSimImages(simImgs)
      setScoredFiles(Array.isArray(scored) ? scored : [])
      setStats(statsData)
      const defaults = {}
      dups.forEach(g => { defaults[g.filehash] = g.files[0].id })
      setKeepChoices(defaults)
    } catch {
      setError('Failed to load data from backend.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  // ── Score all files ───────────────────────────────────────────────────────
  const handleScoreAll = async () => {
    setIsScoring(true)
    try {
      const res = await fetch(`${BACKEND_URL}/files/score-all`, { method: 'POST' })
      if (!res.ok) throw new Error()
      const [scored, statsData] = await Promise.all([
        fetch(`${BACKEND_URL}/files/scored`).then(r => r.json()),
        fetch(`${BACKEND_URL}/files/stats`).then(r => r.json()),
      ])
      setScoredFiles(Array.isArray(scored) ? scored : [])
      setStats(statsData)
      setToast({ type: 'success', message: 'All files scored successfully!' })
    } catch {
      setToast({ type: 'error', message: 'Scoring failed. Check that the backend is running.' })
    } finally {
      setIsScoring(false)
    }
  }

  // ── Search ────────────────────────────────────────────────────────────────
  const handleSearch = async (e) => {
    e && e.preventDefault()
    if (!searchQuery.trim()) return
    setIsSearching(true)
    try {
      const res = await fetch(`${BACKEND_URL}/files/search?q=${encodeURIComponent(searchQuery.trim())}`)
      if (!res.ok) throw new Error()
      setSearchResults(await res.json())
    } catch {
      setToast({ type: 'error', message: 'Search failed. Score files first to build the search index.' })
    } finally {
      setIsSearching(false)
    }
  }

  const clearSearch = () => { setSearchResults(null); setSearchQuery('') }

  // ── Filter & Sort ─────────────────────────────────────────────────────────
  const FILTERS = ['All', 'Safe to delete', 'Archive', 'Keep']

  const filteredFiles = scoredFiles.filter(f => {
    if (filter === 'All') return true
    return f.recommendation && f.recommendation.startsWith(filter)
  })

  const sortedFiles = [...filteredFiles].sort((a, b) => {
    let va, vb
    if (sortBy === 'score')      { va = a.value_score ?? 999; vb = b.value_score ?? 999 }
    else if (sortBy === 'name')  { va = a.filename.toLowerCase(); vb = b.filename.toLowerCase() }
    else if (sortBy === 'size')  { va = a.filesize; vb = b.filesize }
    else                         { va = a.modified_date; vb = b.modified_date }
    if (va < vb) return sortDir === 'asc' ? -1 : 1
    if (va > vb) return sortDir === 'asc' ? 1 : -1
    return 0
  })

  const handleSort = (col) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(col); setSortDir('asc') }
  }

  // ── Checkboxes ────────────────────────────────────────────────────────────
  const activeInView = sortedFiles.filter(f => f.status === 'active')
  const allSelected  = activeInView.length > 0 && activeInView.every(f => selectedIds.has(f.id))

  const toggleSelectAll = () => {
    if (allSelected) setSelectedIds(new Set())
    else setSelectedIds(new Set(activeInView.map(f => f.id)))
  }

  const toggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  // ── Simulate delete ───────────────────────────────────────────────────────
  const selectedList  = sortedFiles.filter(f => selectedIds.has(f.id))
  const selectedBytes = selectedList.reduce((s, f) => s + f.filesize, 0)

  const handleSimulateDelete = async () => {
    if (selectedIds.size === 0) return
    setIsSimulating(true)
    try {
      const res = await fetch(`${BACKEND_URL}/files/simulate-delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file_ids: [...selectedIds] }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      const [scored, statsData] = await Promise.all([
        fetch(`${BACKEND_URL}/files/scored`).then(r => r.json()),
        fetch(`${BACKEND_URL}/files/stats`).then(r => r.json()),
      ])
      setScoredFiles(Array.isArray(scored) ? scored : [])
      setStats(statsData)
      setSelectedIds(new Set())
      setToast({ type: 'success', message: `✓ Freed up ${data.recoverable_mb} MB! ${data.marked_count} files marked for deletion.` })
    } catch {
      setToast({ type: 'error', message: 'Cleanup simulation failed.' })
    } finally {
      setIsSimulating(false)
    }
  }

  // ── Loading state ─────────────────────────────────────────────────────────
  if (loading) return (
    <main className="min-h-screen flex items-center justify-center" style={{ background: '#161616' }}>
      <div className="flex flex-col items-center gap-5">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{
            background: '#1e1e1e',
            boxShadow: '6px 6px 14px #0a0a0a, -6px -6px 14px #2a2a2a',
          }}
        >
          <svg
            className="w-8 h-8 animate-spin"
            style={{ color: '#00e5ff', filter: 'drop-shadow(0 0 8px rgba(0,229,255,0.7))' }}
            fill="none" viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
          </svg>
        </div>
        <p
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            color: '#484848',
            fontSize: '0.75rem',
            letterSpacing: '0.1em',
          }}
        >
          Loading dashboard…
        </p>
      </div>
    </main>
  )

  // ── Error state ───────────────────────────────────────────────────────────
  if (error) return (
    <main className="min-h-screen flex items-center justify-center" style={{ background: '#161616' }}>
      <div
        className="neum p-8 text-center max-w-sm"
        style={{ border: '1px solid rgba(255,82,82,0.15)', boxShadow: '6px 6px 14px #0a0a0a, -6px -6px 14px #2a2a2a, 0 0 20px rgba(255,82,82,0.1)' }}
      >
        <p style={{ fontFamily: "'Space Grotesk', sans-serif", color: '#ff5252', fontWeight: 500 }}>{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 neum-btn-coral px-5 py-2 text-sm"
          style={{ fontFamily: "'Orbitron', sans-serif", fontSize: '0.68rem', letterSpacing: '0.1em' }}
        >
          RETRY
        </button>
      </div>
    </main>
  )

  // ── The TH helper (table heading) ────────────────────────────────────────
  const TH = ({ children, onClick, col, className = '' }) => (
    <th
      onClick={onClick}
      className={`px-4 py-3 ${className} ${onClick ? 'cursor-pointer select-none' : ''}`}
      style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: '0.62rem',
        fontWeight: 600,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: '#484848',
        borderBottom: '1px solid #1a1a1a',
        background: '#191919',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={e => { if (onClick) e.currentTarget.style.color = '#707070' }}
      onMouseLeave={e => { if (onClick) e.currentTarget.style.color = '#484848' }}
    >
      {children}
      {col && <SortIcon active={sortBy === col} dir={sortDir} />}
    </th>
  )

  return (
    <main
      className="min-h-screen text-white px-4 py-10 pb-32"
      style={{ background: '#161616' }}
    >
      <div className="max-w-6xl mx-auto space-y-10">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between flex-wrap gap-4 animate-fade-in">
          <div>
            <h1
              style={{
                fontFamily: "'Orbitron', sans-serif",
                fontWeight: 900,
                fontSize: '2.2rem',
                letterSpacing: '0.08em',
                background: 'linear-gradient(135deg, #ffffff 0%, #00e5ff 60%, #0097a7 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                lineHeight: 1.1,
              }}
            >
              DASHBOARD
            </h1>
            <p
              style={{
                fontFamily: "'DM Sans', sans-serif",
                color: '#484848',
                marginTop: '6px',
                fontSize: '0.8rem',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              Storage analysis · Value scoring · Cleanup simulation
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <NButton id="score-all-btn" onClick={handleScoreAll} disabled={isScoring} accentColor="#00e5ff">
              {isScoring ? <><Spinner size={4} /> SCORING…</> : '🧠 SCORE ALL FILES'}
            </NButton>
            <NButton id="go-upload-btn" onClick={() => navigate('/')} accentColor="#9d4edd">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/>
              </svg>
              SCAN MORE
            </NButton>
          </div>
        </div>

        {/* ── Stats Cards ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
          <StatCard
            label="Total Storage"
            value={stats ? `${stats.total_storage_mb.toFixed(1)} MB` : '—'}
            sub={`${stats?.total_files ?? 0} files indexed`}
            accentColor="#00e5ff"
          />
          <StatCard
            label="Duplicates"
            value={dupGroups.length}
            sub={`${dupGroups.length} group${dupGroups.length !== 1 ? 's' : ''} found`}
            accentColor="#9d4edd"
          />
          <StatCard
            label="Safe to Delete"
            value={stats?.safe_to_delete_count ?? 0}
            sub="low-value files"
            accentColor="#ff5252"
          />
          <StatCard
            label="Recoverable"
            value={stats ? `${stats.recoverable_mb.toFixed(1)} MB` : '—'}
            sub="if safe files removed"
            accentColor="#ffb400"
          />
        </div>

        {/* ── Search Bar ───────────────────────────────────────────────────── */}
        <form onSubmit={handleSearch} className="flex items-center gap-3 animate-fade-in">
          <div className="relative flex-1">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
              style={{ color: '#484848' }}
              fill="none" viewBox="0 0 24 24" stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input
              id="search-input"
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Try: find my latest resume, old screenshots…"
              className="neum-input w-full pl-11 pr-4 py-3.5"
              style={{ fontSize: '0.82rem' }}
            />
          </div>
          <NButton
            id="search-btn"
            onClick={handleSearch}
            disabled={isSearching || !searchQuery.trim()}
            accentColor="#00e5ff"
          >
            {isSearching ? <><Spinner size={4} /> SEARCHING…</> : 'SEARCH'}
          </NButton>
          {searchResults !== null && (
            <NButton onClick={clearSearch} accentColor="#ff5252">
              CLEAR
            </NButton>
          )}
        </form>

        {/* ── Search Results ────────────────────────────────────────────────── */}
        {searchResults !== null && (
          <section className="space-y-3 animate-slide-up">
            <div className="flex items-center justify-between">
              <SectionHeader icon="🔍" title="Search Results" count={searchResults.length} accentColor="#00e5ff" />
              <button
                onClick={clearSearch}
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.65rem',
                  color: '#484848',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  letterSpacing: '0.08em',
                }}
                onMouseEnter={e => e.currentTarget.style.color = '#707070'}
                onMouseLeave={e => e.currentTarget.style.color = '#484848'}
              >
                CLEAR ×
              </button>
            </div>
            {searchResults.length === 0 ? (
              <div
                className="neum-inset py-6 text-center"
                style={{ fontFamily: "'Space Grotesk', sans-serif", color: '#484848', fontSize: '0.82rem' }}
              >
                No results found for that query.
              </div>
            ) : (
              <div className="space-y-2">
                {searchResults.map((result, i) => (
                  <div
                    key={i}
                    className="neum p-4 flex items-center gap-4 transition-all duration-200 hover:scale-[1.005]"
                    style={{ borderLeft: '2px solid rgba(0,229,255,0.15)' }}
                  >
                    <div
                      className="flex-shrink-0 flex flex-col items-center justify-center w-16 h-16 rounded-xl"
                      style={{
                        background: 'rgba(0,229,255,0.05)',
                        border: '1px solid rgba(0,229,255,0.15)',
                        boxShadow: 'inset 2px 2px 5px #0a0a0a, inset -2px -2px 5px #242424',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "'Orbitron', sans-serif",
                          fontWeight: 800,
                          fontSize: '0.9rem',
                          color: '#00e5ff',
                          textShadow: '0 0 8px rgba(0,229,255,0.5)',
                        }}
                      >
                        {fmtPct(result.similarity_score)}
                      </span>
                      <span
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: '0.58rem',
                          color: '#484848',
                        }}
                      >
                        match
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className="truncate"
                        style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, color: '#c0c0c0', fontSize: '0.85rem' }}
                      >
                        {result.file.filename}
                      </p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span
                          style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: '0.62rem',
                            padding: '1px 6px',
                            borderRadius: '4px',
                            background: '#252525',
                            color: '#606060',
                            textTransform: 'uppercase',
                            border: '1px solid #2a2a2a',
                          }}
                        >
                          {result.file.filetype}
                        </span>
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.68rem', color: '#484848' }}>
                          {formatBytes(result.file.filesize)}
                        </span>
                        <ScoreBadge score={result.file.value_score} />
                      </div>
                      {result.file.recommendation && (
                        <p
                          className="truncate mt-1"
                          style={{ fontFamily: "'DM Sans', sans-serif", fontSize: '0.72rem', color: '#484848' }}
                        >
                          {result.file.recommendation}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ── Value Score Table ─────────────────────────────────────────────── */}
        <section className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <SectionHeader icon="🗂️" title="File Value Scores" count={sortedFiles.length} accentColor="#00e5ff" />
            {/* Filter Pills */}
            <div className="flex items-center gap-2 flex-wrap">
              {FILTERS.map(f => (
                <FilterPill
                  key={f}
                  label={f}
                  active={filter === f}
                  onClick={() => { setFilter(f); setSelectedIds(new Set()) }}
                />
              ))}
            </div>
          </div>

          {scoredFiles.length === 0 ? (
            <div
              className="neum py-12 flex flex-col items-center gap-4 text-center"
              style={{ border: '1px solid #1e1e1e' }}
            >
              <span className="text-4xl animate-float">🧠</span>
              <p
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  color: '#c0c0c0',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                }}
              >
                No files scored yet
              </p>
              <p
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  color: '#484848',
                  fontSize: '0.8rem',
                  maxWidth: '360px',
                }}
              >
                Click &quot;Score All Files&quot; to analyze your files and get AI-powered cleanup recommendations.
              </p>
              <NButton onClick={handleScoreAll} disabled={isScoring}>
                {isScoring ? 'SCORING…' : '🧠 SCORE ALL FILES'}
              </NButton>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div
              className="neum-inset py-8 text-center"
              style={{ fontFamily: "'Space Grotesk', sans-serif", color: '#484848', fontSize: '0.82rem' }}
            >
              No files match the &quot;{filter}&quot; filter.
            </div>
          ) : (
            <div
              className="rounded-2xl overflow-hidden"
              style={{
                background: '#1a1a1a',
                boxShadow: '6px 6px 14px #0a0a0a, -6px -6px 14px #2a2a2a',
                border: '1px solid #1e1e1e',
              }}
            >
              <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <TH className="text-center w-10">
                      <input
                        id="select-all-checkbox"
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                        className="neum-checkbox"
                      />
                    </TH>
                    <TH onClick={() => handleSort('name')} col="name" className="text-left">Filename</TH>
                    <TH className="text-left hidden sm:table-cell">Type</TH>
                    <TH onClick={() => handleSort('size')} col="size" className="text-right hidden md:table-cell">Size</TH>
                    <TH onClick={() => handleSort('date')} col="date" className="text-left hidden lg:table-cell">Modified</TH>
                    <TH onClick={() => handleSort('score')} col="score" className="text-center">Score</TH>
                    <TH className="text-left">Recommendation</TH>
                  </tr>
                </thead>
                <tbody>
                  {sortedFiles.map((file, idx) => {
                    const isPending  = file.status === 'pending_delete'
                    const isSelected = selectedIds.has(file.id)
                    return (
                      <tr
                        key={file.id}
                        id={`file-row-${file.id}`}
                        className="table-row-hover transition-colors"
                        style={{
                          borderBottom: '1px solid #1e1e1e',
                          opacity: isPending ? 0.35 : 1,
                          background: isSelected ? 'rgba(0,229,255,0.03)' : 'transparent',
                        }}
                      >
                        <td className="px-4 py-3 text-center">
                          {!isPending && (
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelect(file.id)}
                              className="neum-checkbox"
                            />
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <p
                            className="truncate max-w-[200px]"
                            style={{
                              fontFamily: "'Space Grotesk', sans-serif",
                              fontWeight: 500,
                              color: '#c0c0c0',
                              fontSize: '0.82rem',
                            }}
                          >
                            {file.filename}
                          </p>
                          <p
                            className="truncate max-w-[200px] mt-0.5"
                            style={{
                              fontFamily: "'JetBrains Mono', monospace",
                              fontSize: '0.62rem',
                              color: '#383838',
                            }}
                          >
                            {file.filepath}
                          </p>
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell">
                          <span
                            style={{
                              fontFamily: "'JetBrains Mono', monospace",
                              fontSize: '0.62rem',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              background: '#252525',
                              color: '#585858',
                              textTransform: 'uppercase',
                              border: '1px solid #2a2a2a',
                            }}
                          >
                            {file.filetype || '—'}
                          </span>
                        </td>
                        <td
                          className="px-4 py-3 text-right hidden md:table-cell"
                          style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: '0.7rem',
                            color: '#484848',
                          }}
                        >
                          {formatBytes(file.filesize)}
                        </td>
                        <td
                          className="px-4 py-3 hidden lg:table-cell"
                          style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: '0.68rem',
                            color: '#484848',
                          }}
                        >
                          {fmtDate(file.modified_date)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <ScoreBadge score={file.value_score} />
                        </td>
                        <td className="px-4 py-3">
                          {isPending ? (
                            <span
                              className="badge-coral"
                              style={{ fontSize: '0.6rem' }}
                            >
                              PENDING DELETION
                            </span>
                          ) : (
                            <span
                              className="line-clamp-2"
                              style={{
                                fontFamily: "'DM Sans', sans-serif",
                                fontSize: '0.72rem',
                                color: '#484848',
                              }}
                            >
                              {file.recommendation || '—'}
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* EXACT DUPLICATES                                                  */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <section className="space-y-4">
          <SectionHeader icon="⚠️" title="Exact Duplicate Files" count={dupGroups.length} accentColor="#ffb400" />

          {dupGroups.length === 0
            ? <EmptySection message="No exact duplicates found" />
            : (
              <div className="space-y-4">
                {dupGroups.map((group, gi) => (
                  <div
                    key={group.filehash}
                    id={`dup-group-${gi}`}
                    className="rounded-2xl overflow-hidden"
                    style={{
                      background: '#1a1a1a',
                      boxShadow: '6px 6px 14px #0a0a0a, -6px -6px 14px #2a2a2a',
                      border: '1px solid #1e1e1e',
                    }}
                  >
                    {/* Group header */}
                    <div
                      className="flex items-center justify-between px-5 py-3.5"
                      style={{ background: '#191919', borderBottom: '1px solid #1e1e1e' }}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ background: '#ffb400', boxShadow: '0 0 6px rgba(255,180,0,0.6)' }}
                        />
                        <span
                          className="truncate max-w-[180px] sm:max-w-xs"
                          style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: '0.65rem',
                            color: '#484848',
                          }}
                        >
                          {group.filehash.slice(0, 16)}…
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span
                          style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: '0.65rem',
                            color: '#484848',
                          }}
                        >
                          {group.count} copies
                        </span>
                        <span
                          className="badge-coral"
                          style={{ fontSize: '0.6rem' }}
                        >
                          {formatBytes(group.wasted_bytes)} wasted
                        </span>
                      </div>
                    </div>
                    {/* Files table */}
                    <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <TH className="text-left w-8">Keep</TH>
                          <TH className="text-left">Filename</TH>
                          <TH className="text-left hidden sm:table-cell">Type</TH>
                          <TH className="text-right hidden sm:table-cell">Size</TH>
                          <TH className="text-left hidden md:table-cell">Uploaded</TH>
                        </tr>
                      </thead>
                      <tbody>
                        {group.files.map(file => {
                          const isKept = keepChoices[group.filehash] === file.id
                          return (
                            <tr
                              key={file.id}
                              className="table-row-hover transition-colors"
                              style={{
                                borderBottom: '1px solid #1e1e1e',
                                background: isKept ? 'rgba(0,229,255,0.025)' : 'transparent',
                              }}
                            >
                              <td className="px-5 py-3.5">
                                <input
                                  id={`keep-${group.filehash}-${file.id}`}
                                  type="radio"
                                  name={`keep-${group.filehash}`}
                                  checked={isKept}
                                  onChange={() => setKeepChoices(p => ({ ...p, [group.filehash]: file.id }))}
                                  className="neum-radio"
                                />
                              </td>
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-2">
                                  <span
                                    style={{
                                      fontFamily: "'Space Grotesk', sans-serif",
                                      fontWeight: 500,
                                      color: '#c0c0c0',
                                      fontSize: '0.82rem',
                                    }}
                                  >
                                    {file.filename}
                                  </span>
                                  {isKept && (
                                    <span className="badge-cyan" style={{ fontSize: '0.55rem' }}>KEEP</span>
                                  )}
                                </div>
                                <p
                                  className="mt-0.5 truncate max-w-xs"
                                  style={{
                                    fontFamily: "'JetBrains Mono', monospace",
                                    fontSize: '0.6rem',
                                    color: '#383838',
                                  }}
                                >
                                  {file.filepath}
                                </p>
                              </td>
                              <td className="px-5 py-3.5 hidden sm:table-cell">
                                <span
                                  style={{
                                    fontFamily: "'JetBrains Mono', monospace",
                                    fontSize: '0.62rem',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    background: '#252525',
                                    color: '#585858',
                                    textTransform: 'uppercase',
                                    border: '1px solid #2a2a2a',
                                  }}
                                >
                                  {file.filetype || '—'}
                                </span>
                              </td>
                              <td
                                className="px-5 py-3.5 text-right hidden sm:table-cell"
                                style={{
                                  fontFamily: "'JetBrains Mono', monospace",
                                  fontSize: '0.7rem',
                                  color: '#484848',
                                }}
                              >
                                {formatBytes(file.filesize)}
                              </td>
                              <td
                                className="px-5 py-3.5 hidden md:table-cell"
                                style={{
                                  fontFamily: "'JetBrains Mono', monospace",
                                  fontSize: '0.65rem',
                                  color: '#484848',
                                }}
                              >
                                {new Date(file.created_date).toLocaleString()}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            )
          }
        </section>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SIMILAR DOCUMENTS                                                 */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <section className="space-y-4">
          <SectionHeader icon="📄" title="Similar Documents" count={simPairs.length} accentColor="#00e5ff" />
          <p
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '0.75rem',
              color: '#404040',
              letterSpacing: '0.02em',
            }}
          >
            Files with similar content that aren't byte-identical (cosine similarity ≥ 85%).
            Detected using the{' '}
            <span style={{ fontFamily: "'JetBrains Mono', monospace", color: '#585858' }}>all-MiniLM-L6-v2</span>
            {' '}embedding model.
          </p>

          {simPairs.length === 0
            ? <EmptySection message="No similar documents found" />
            : (
              <div className="space-y-3">
                {simPairs.map((pair, i) => {
                  const { color, glow } = simColor(pair.similarity)
                  return (
                    <div
                      key={i}
                      id={`sim-pair-${i}`}
                      className="neum p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-all hover:scale-[1.005]"
                      style={{ borderLeft: `2px solid ${color}33` }}
                    >
                      <div
                        className="flex-shrink-0 flex flex-col items-center justify-center w-20 h-20 rounded-2xl"
                        style={{
                          background: `${color}0a`,
                          border: `1px solid ${color}33`,
                          boxShadow: `inset 2px 2px 5px #0a0a0a, inset -2px -2px 5px #242424, 0 0 14px ${glow}`,
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "'Orbitron', sans-serif",
                            fontWeight: 800,
                            fontSize: '1.1rem',
                            color,
                            textShadow: `0 0 10px ${glow}`,
                          }}
                        >
                          {fmtPct(pair.similarity)}
                        </span>
                        <span
                          style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: '0.55rem',
                            color: '#484848',
                            marginTop: '2px',
                          }}
                        >
                          similar
                        </span>
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {[pair.file_a, pair.file_b].map((f, fi) => (
                            <div
                              key={fi}
                              className="flex items-center gap-2 px-3 py-2.5 rounded-xl"
                              style={{
                                background: '#252525',
                                boxShadow: 'inset 2px 2px 5px #0a0a0a, inset -2px -2px 5px #303030',
                              }}
                            >
                              <span
                                style={{
                                  fontFamily: "'JetBrains Mono', monospace",
                                  fontSize: '0.62rem',
                                  padding: '1px 5px',
                                  borderRadius: '4px',
                                  background: '#1e1e1e',
                                  color: '#585858',
                                  textTransform: 'uppercase',
                                  flexShrink: 0,
                                  border: '1px solid #2a2a2a',
                                }}
                              >
                                {f.filetype}
                              </span>
                              <div className="min-w-0">
                                <p
                                  className="truncate"
                                  style={{
                                    fontFamily: "'Space Grotesk', sans-serif",
                                    fontSize: '0.8rem',
                                    fontWeight: 500,
                                    color: '#a0a0a0',
                                  }}
                                >
                                  {f.filename}
                                </p>
                                <p
                                  style={{
                                    fontFamily: "'JetBrains Mono', monospace",
                                    fontSize: '0.65rem',
                                    color: '#484848',
                                  }}
                                >
                                  {formatBytes(f.filesize)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div
                          className="flex items-center gap-2"
                          style={{
                            fontFamily: "'DM Sans', sans-serif",
                            fontSize: '0.72rem',
                            color: '#00e5ff',
                          }}
                        >
                          <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                          </svg>
                          {pair.suggestion}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          }
        </section>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SIMILAR IMAGES                                                    */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <section className="space-y-4">
          <SectionHeader icon="🖼️" title="Similar Images" count={simImages.length} accentColor="#ff5252" />
          <p
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '0.75rem',
              color: '#404040',
            }}
          >
            Images that look visually similar but aren't byte-identical (perceptual hash Hamming distance ≤ 10).
          </p>

          {simImages.length === 0
            ? <EmptySection message="No similar images found" />
            : (
              <div className="space-y-3">
                {simImages.map((pair, i) => (
                  <div
                    key={i}
                    id={`sim-img-${i}`}
                    className="neum p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-all hover:scale-[1.005]"
                    style={{ borderLeft: '2px solid rgba(255,82,82,0.2)' }}
                  >
                    <div
                      className="flex-shrink-0 flex flex-col items-center justify-center w-20 h-20 rounded-2xl"
                      style={{
                        background: 'rgba(255,82,82,0.06)',
                        border: '1px solid rgba(255,82,82,0.2)',
                        boxShadow: 'inset 2px 2px 5px #0a0a0a, inset -2px -2px 5px #242424, 0 0 14px rgba(255,82,82,0.15)',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "'Orbitron', sans-serif",
                          fontWeight: 800,
                          fontSize: '1.3rem',
                          color: '#ff5252',
                          textShadow: '0 0 10px rgba(255,82,82,0.5)',
                        }}
                      >
                        {pair.hamming_distance}
                      </span>
                      <span
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: '0.55rem',
                          color: '#484848',
                          marginTop: '2px',
                        }}
                      >
                        bits diff
                      </span>
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {[pair.file_a, pair.file_b].map((f, fi) => (
                          <div
                            key={fi}
                            className="flex items-center gap-2 px-3 py-2.5 rounded-xl"
                            style={{
                              background: '#252525',
                              boxShadow: 'inset 2px 2px 5px #0a0a0a, inset -2px -2px 5px #303030',
                            }}
                          >
                            <span
                              style={{
                                fontFamily: "'JetBrains Mono', monospace",
                                fontSize: '0.62rem',
                                padding: '1px 5px',
                                borderRadius: '4px',
                                background: '#1e1e1e',
                                color: '#585858',
                                textTransform: 'uppercase',
                                flexShrink: 0,
                                border: '1px solid #2a2a2a',
                              }}
                            >
                              {f.filetype}
                            </span>
                            <div className="min-w-0">
                              <p
                                className="truncate"
                                style={{
                                  fontFamily: "'Space Grotesk', sans-serif",
                                  fontSize: '0.8rem',
                                  fontWeight: 500,
                                  color: '#a0a0a0',
                                }}
                              >
                                {f.filename}
                              </p>
                              <p
                                style={{
                                  fontFamily: "'JetBrains Mono', monospace",
                                  fontSize: '0.65rem',
                                  color: '#484848',
                                }}
                              >
                                {formatBytes(f.filesize)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div
                        className="flex items-center gap-2"
                        style={{
                          fontFamily: "'DM Sans', sans-serif",
                          fontSize: '0.72rem',
                          color: '#ff5252',
                        }}
                      >
                        <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        {pair.suggestion}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          }
        </section>

        {/* ── Empty all-files state ──────────────────────────────────────────── */}
        {allFiles.length === 0 && (
          <div className="neum py-12 flex flex-col items-center gap-4 text-center">
            <p
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                color: '#606060',
                fontWeight: 500,
                fontSize: '0.85rem',
              }}
            >
              No files scanned yet.
            </p>
            <NButton onClick={() => navigate('/')}>
              UPLOAD FILES
            </NButton>
          </div>
        )}

        {/* ── Decorative footer ─────────────────────────────────────────────── */}
        <div>
          <div className="divider-glow" />
          <p
            className="text-center mt-3"
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.62rem',
              color: '#2a2a2a',
              letterSpacing: '0.1em',
            }}
          >
            StorageIQ v2.0 · AI Analysis Engine · Value-Based File Management System
          </p>
        </div>

      </div>

      {/* ── Sticky Cleanup Bar ─────────────────────────────────────────────── */}
      {selectedIds.size > 0 && (
        <div
          className="fixed bottom-0 left-0 right-0 z-40 px-6 py-4 shadow-2xl"
          style={{
            background: '#161616',
            borderTop: '1px solid #1e1e1e',
            boxShadow: '0 -8px 32px rgba(0,0,0,0.6)',
          }}
        >
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p
                style={{
                  fontFamily: "'Orbitron', sans-serif",
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  letterSpacing: '0.08em',
                  color: '#c0c0c0',
                }}
              >
                {selectedIds.size} file{selectedIds.size !== 1 ? 's' : ''} selected
              </p>
              <p
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.65rem',
                  color: '#484848',
                  marginTop: '2px',
                }}
              >
                {formatBytes(selectedBytes)} will be marked for deletion
              </p>
            </div>
            <div className="flex items-center gap-3">
              <NButton onClick={() => setSelectedIds(new Set())} accentColor="#606060">
                CANCEL
              </NButton>
              <NButton
                id="cleanup-btn"
                onClick={handleSimulateDelete}
                disabled={isSimulating}
                accentColor="#ff5252"
              >
                {isSimulating
                  ? <><Spinner size={4} /> SIMULATING…</>
                  : `🗑️ CLEAN UP ${selectedIds.size} FILE${selectedIds.size !== 1 ? 'S' : ''} · ${formatBytes(selectedBytes)}`
                }
              </NButton>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ─────────────────────────────────────────────────────────── */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </main>
  )
}
