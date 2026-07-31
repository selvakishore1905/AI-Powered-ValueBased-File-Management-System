import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function formatBytes(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

/* ── Feature card ─────────────────────────────────────────────────────────── */
function FeatureCard({ icon, label, desc, accentColor = '#00e5ff' }) {
  return (
    <div
      className="neum p-5 flex flex-col gap-2 transition-all duration-300 hover:scale-[1.02]"
      style={{ cursor: 'default' }}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-1"
        style={{
          background: `rgba(${accentColor === '#00e5ff' ? '0,229,255' : accentColor === '#ff5252' ? '255,82,82' : '255,180,0'},0.08)`,
          border: `1px solid ${accentColor}22`,
          boxShadow: `0 0 14px ${accentColor}22`,
          color: accentColor,
          filter: `drop-shadow(0 0 4px ${accentColor}55)`,
        }}
      >
        {icon}
      </div>
      <p
        style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 600,
          fontSize: '0.85rem',
          color: '#c0c0c0',
        }}
      >
        {label}
      </p>
      <p style={{ fontSize: '0.75rem', color: '#606060', lineHeight: 1.5 }}>{desc}</p>
    </div>
  )
}

export default function UploadPage() {
  const [backendStatus, setBackendStatus] = useState('checking')
  const [isDragging, setIsDragging]       = useState(false)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [uploadState, setUploadState]     = useState('idle')
  const [errorMsg, setErrorMsg]           = useState('')
  const [powerOn, setPowerOn]             = useState(true)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  // ── health check ──────────────────────────────────────────────────────────
  useEffect(() => {
    fetch(`${BACKEND_URL}/health`)
      .then((res) => { if (!res.ok) throw new Error(); return res.json() })
      .then((data) => setBackendStatus(data.status === 'ok' ? 'connected' : 'error'))
      .catch(() => setBackendStatus('error'))
  }, [])

  // ── drag & drop ───────────────────────────────────────────────────────────
  const onDragOver  = useCallback((e) => { e.preventDefault(); setIsDragging(true) }, [])
  const onDragLeave = useCallback(() => setIsDragging(false), [])
  const onDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    const files = Array.from(e.dataTransfer.files)
    if (files.length) setSelectedFiles(prev => [...prev, ...files])
  }, [])

  const onFileInput = (e) => {
    const files = Array.from(e.target.files)
    if (files.length) setSelectedFiles(prev => [...prev, ...files])
  }

  const removeFile = (idx) =>
    setSelectedFiles(prev => prev.filter((_, i) => i !== idx))

  // ── upload ────────────────────────────────────────────────────────────────
  const handleUpload = async () => {
    if (!selectedFiles.length) return
    setUploadState('uploading')
    setErrorMsg('')
    try {
      const form = new FormData()
      selectedFiles.forEach(f => form.append('files', f))
      const res = await fetch(`${BACKEND_URL}/upload/scan`, { method: 'POST', body: form })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.detail || `Server error ${res.status}`)
      }
      setUploadState('done')
      setTimeout(() => navigate('/dashboard'), 800)
    } catch (err) {
      setUploadState('error')
      setErrorMsg(err.message || 'Upload failed')
    }
  }

  // ── status dot ────────────────────────────────────────────────────────────
  const statusMap = {
    checking:  { label: 'Connecting…',        color: '#ffb400', glow: 'rgba(255,180,0,0.5)',   pulse: true },
    connected: { label: 'Backend Online',     color: '#00e5ff', glow: 'rgba(0,229,255,0.5)',   pulse: false },
    error:     { label: 'Backend Unreachable', color: '#ff5252', glow: 'rgba(255,82,82,0.5)',  pulse: false },
  }
  const sc = statusMap[backendStatus]

  return (
    <main
      className="min-h-screen text-white px-4 py-12 flex flex-col items-center gap-10"
      style={{ background: '#161616' }}
    >
      {/* ── Page Header ──────────────────────────────────────────── */}
      <div className="text-center space-y-3 animate-fade-in">
        {/* Power toggle row */}
        <div className="flex items-center justify-center gap-4 mb-4">
          {/* Active power button */}
          <button
            onClick={() => setPowerOn(p => !p)}
            className={`power-btn ${powerOn ? 'active' : ''}`}
            title="Toggle active"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5.636 5.636a9 9 0 1012.728 0M12 3v9"/>
            </svg>
          </button>
        </div>

        <h1
          className="text-5xl font-black tracking-tight"
          style={{
            fontFamily: "'Orbitron', sans-serif",
            fontWeight: 900,
            background: 'linear-gradient(135deg, #ffffff 0%, #00e5ff 50%, #0097a7 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            letterSpacing: '0.08em',
            lineHeight: 1.1,
          }}
        >
          STORAGEIQ
        </h1>

        <p
          style={{
            fontFamily: "'DM Sans', sans-serif",
            color: '#606060',
            fontSize: '0.9rem',
            fontWeight: 400,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          AI‑Powered Value‑Based File Management
        </p>

        {/* Status indicator */}
        <div className="flex items-center justify-center gap-2 pt-2">
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{
              background: sc.color,
              boxShadow: `0 0 8px ${sc.glow}`,
              animation: sc.pulse ? 'pulse 1.5s infinite' : 'none',
            }}
          />
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.72rem',
              color: sc.color,
              textShadow: `0 0 8px ${sc.glow}`,
              letterSpacing: '0.06em',
            }}
          >
            {sc.label}
          </span>
        </div>
      </div>

      {/* ── Feature strip ────────────────────────────────────────── */}
      <div className="w-full max-w-2xl grid grid-cols-3 gap-4">
        <FeatureCard icon="🔍" label="Detect Duplicates"   desc="Byte-perfect exact copy detection" accentColor="#00e5ff" />
        <FeatureCard icon="🧠" label="AI Value Scoring"   desc="LLM-powered importance ranking"    accentColor="#ffb400" />
        <FeatureCard icon="🗑️" label="Simulate Cleanup"   desc="Reclaim space risk-free"           accentColor="#ff5252" />
      </div>

      {/* ── Drop zone ─────────────────────────────────────────────── */}
      <div
        id="drop-zone"
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className="w-full max-w-2xl neum cursor-pointer transition-all duration-300 flex flex-col items-center justify-center gap-5 p-14"
        style={{
          background: isDragging ? 'rgba(0,229,255,0.04)' : '#1a1a1a',
          boxShadow: isDragging
            ? '6px 6px 14px #0a0a0a, -6px -6px 14px #2a2a2a, 0 0 30px rgba(0,229,255,0.15)'
            : '6px 6px 14px #0a0a0a, -6px -6px 14px #2a2a2a',
          border: isDragging
            ? '1px dashed rgba(0,229,255,0.4)'
            : '1px dashed rgba(255,255,255,0.05)',
          transform: isDragging ? 'scale(1.01)' : 'scale(1)',
        }}
      >
        {/* Upload icon */}
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center animate-float"
          style={{
            background: 'rgba(0,229,255,0.06)',
            border: '1px solid rgba(0,229,255,0.12)',
            boxShadow: '0 0 24px rgba(0,229,255,0.1)',
          }}
        >
          <svg
            className="w-10 h-10"
            style={{ color: '#00e5ff', filter: 'drop-shadow(0 0 8px rgba(0,229,255,0.5))' }}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
        </div>

        <div className="text-center">
          <p
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 600,
              fontSize: '0.95rem',
              color: '#a0a0a0',
            }}
          >
            Drop files here or{' '}
            <span style={{ color: '#00e5ff', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
              browse
            </span>
          </p>
          <p
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '0.78rem',
              color: '#484848',
              marginTop: '6px',
              letterSpacing: '0.04em',
            }}
          >
            Any file type · Multiple files supported
          </p>
        </div>

        <input ref={inputRef} id="file-input" type="file" multiple className="hidden" onChange={onFileInput} />
      </div>

      {/* ── Selected file list ─────────────────────────────────────── */}
      {selectedFiles.length > 0 && (
        <div className="w-full max-w-2xl space-y-3 animate-slide-up">
          <p
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#606060',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''} queued
          </p>

          <div
            className="neum-inset divide-y max-h-56 overflow-y-auto"
            style={{ divideColor: '#222' }}
          >
            {selectedFiles.map((f, i) => (
              <div key={i} className="flex items-center justify-between px-4 py-3 group">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '0.68rem',
                      fontWeight: 500,
                      padding: '2px 7px',
                      borderRadius: '5px',
                      background: '#252525',
                      color: '#606060',
                      textTransform: 'uppercase',
                      border: '1px solid #2a2a2a',
                      flexShrink: 0,
                    }}
                  >
                    {f.name.split('.').pop()}
                  </span>
                  <span
                    className="truncate"
                    style={{
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontSize: '0.82rem',
                      color: '#909090',
                    }}
                  >
                    {f.name}
                  </span>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 ml-2">
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '0.7rem',
                      color: '#484848',
                    }}
                  >
                    {formatBytes(f.size)}
                  </span>
                  <button
                    id={`remove-file-${i}`}
                    onClick={(e) => { e.stopPropagation(); removeFile(i) }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ color: '#484848', background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#ff5252'}
                    onMouseLeave={e => e.currentTarget.style.color = '#484848'}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Upload button ──────────────────────────────────────────── */}
      <button
        id="upload-btn"
        onClick={handleUpload}
        disabled={!selectedFiles.length || uploadState === 'uploading' || uploadState === 'done'}
        className="px-10 py-4 rounded-2xl font-semibold transition-all duration-200 flex items-center gap-3 disabled:cursor-not-allowed"
        style={{
          fontFamily: "'Orbitron', sans-serif",
          fontSize: '0.78rem',
          letterSpacing: '0.12em',
          fontWeight: 700,
          background: !selectedFiles.length
            ? '#1a1a1a'
            : uploadState === 'done'
              ? 'rgba(0,229,255,0.08)'
              : 'rgba(0,229,255,0.08)',
          color: !selectedFiles.length
            ? '#383838'
            : uploadState === 'done'
              ? '#00e5ff'
              : '#00e5ff',
          boxShadow: !selectedFiles.length
            ? '5px 5px 12px #0a0a0a, -5px -5px 12px #2a2a2a'
            : uploadState === 'done'
              ? '5px 5px 12px #0a0a0a, -5px -5px 12px #2a2a2a, 0 0 24px rgba(0,229,255,0.3)'
              : '5px 5px 12px #0a0a0a, -5px -5px 12px #2a2a2a, 0 0 20px rgba(0,229,255,0.2)',
          border: !selectedFiles.length
            ? '1px solid #222'
            : '1px solid rgba(0,229,255,0.2)',
          textShadow: selectedFiles.length ? '0 0 10px rgba(0,229,255,0.5)' : 'none',
          transform: selectedFiles.length && uploadState === 'idle' ? 'scale(1)' : 'scale(1)',
        }}
        onMouseEnter={e => {
          if (selectedFiles.length && uploadState === 'idle') {
            e.currentTarget.style.boxShadow = '7px 7px 16px #080808, -7px -7px 16px #2e2e2e, 0 0 30px rgba(0,229,255,0.35)'
            e.currentTarget.style.transform = 'scale(1.02)'
          }
        }}
        onMouseLeave={e => {
          e.currentTarget.style.boxShadow = '5px 5px 12px #0a0a0a, -5px -5px 12px #2a2a2a, 0 0 20px rgba(0,229,255,0.2)'
          e.currentTarget.style.transform = 'scale(1)'
        }}
      >
        {uploadState === 'uploading' && (
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        )}
        {uploadState === 'done' && (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        )}
        {{
          idle:      'SCAN FOR DUPLICATES →',
          uploading: 'SCANNING…',
          done:      'DONE — REDIRECTING',
          error:     'RETRY UPLOAD',
        }[uploadState]}
      </button>

      {/* ── Error message ──────────────────────────────────────────── */}
      {uploadState === 'error' && errorMsg && (
        <div
          className="w-full max-w-2xl px-5 py-3 rounded-xl text-sm animate-slide-up"
          style={{
            background: 'rgba(255,82,82,0.06)',
            border: '1px solid rgba(255,82,82,0.2)',
            color: '#ff5252',
            fontFamily: "'Space Grotesk', sans-serif",
            boxShadow: '0 0 16px rgba(255,82,82,0.1)',
          }}
        >
          ⚠ {errorMsg}
        </div>
      )}

      {/* ── Decorative bottom divider ─────────────────────────────── */}
      <div className="w-full max-w-2xl" style={{ marginTop: 'auto' }}>
        <div className="divider-glow" />
        <p
          className="text-center mt-3"
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.65rem',
            color: '#383838',
            letterSpacing: '0.1em',
          }}
        >
          StorageIQ v2.0 · AI-Powered Analysis Engine
        </p>
      </div>
    </main>
  )
}
