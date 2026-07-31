import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import UploadPage from './pages/UploadPage'
import DashboardPage from './pages/DashboardPage'

export default function App() {
  return (
    <BrowserRouter>
      {/* ── Top Navigation Bar ─────────────────────────────────────── */}
      <nav
        style={{ background: '#161616', borderBottom: '1px solid #232323' }}
        className="sticky top-0 z-50 backdrop-blur-md px-6 py-3.5 flex items-center gap-6"
      >
        {/* Logo */}
        <span className="mr-auto flex items-center gap-2">
          {/* Power icon */}
          <svg
            className="w-5 h-5"
            style={{ color: '#00e5ff', filter: 'drop-shadow(0 0 6px rgba(0,229,255,0.7))' }}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5.636 5.636a9 9 0 1012.728 0M12 3v9"/>
          </svg>
          <span
            style={{
              fontFamily: "'Orbitron', sans-serif",
              fontWeight: 800,
              fontSize: '1.1rem',
              letterSpacing: '0.12em',
              background: 'linear-gradient(135deg, #00e5ff, #0097a7)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: 'none',
            }}
          >
            StorageIQ
          </span>
        </span>

        <NavLink
          to="/"
          end
          id="nav-upload"
          className={({ isActive }) =>
            `text-sm font-medium px-4 py-2 rounded-xl transition-all neum-btn ${
              isActive
                ? 'text-[#00e5ff] border border-[rgba(0,229,255,0.2)] shadow-[0_0_14px_rgba(0,229,255,0.2)]'
                : 'text-[#606060] hover:text-[#a0a0a0]'
            }`
          }
          style={{ fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '0.03em' }}
        >
          Upload
        </NavLink>

        <NavLink
          to="/dashboard"
          id="nav-dashboard"
          className={({ isActive }) =>
            `text-sm font-medium px-4 py-2 rounded-xl transition-all neum-btn ${
              isActive
                ? 'text-[#00e5ff] border border-[rgba(0,229,255,0.2)] shadow-[0_0_14px_rgba(0,229,255,0.2)]'
                : 'text-[#606060] hover:text-[#a0a0a0]'
            }`
          }
          style={{ fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '0.03em' }}
        >
          Dashboard
        </NavLink>
      </nav>

      <Routes>
        <Route path="/"          element={<UploadPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </BrowserRouter>
  )
}
