import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { adminSignOut } from '../../lib/api'
import { useAuth } from '../../contexts/AuthContext'
import ScanCardModal from '../../components/admin/ScanCardModal'
import AssignCardModal from '../../components/admin/AssignCardModal'
import { Camera } from 'lucide-react'
import toast from 'react-hot-toast'
import './AdminLayout.css'

const ADMIN_NAV = [
  { to: '/admin/shops',        icon: '🏪', label: 'Shops' },
  { to: '/admin/qr-generator', icon: '🔳', label: 'QR & Cards' },
  { to: '/admin/analytics',    icon: '📊', label: 'Analytics' },
  { to: '/admin/settings',     icon: '⚙️', label: 'Settings' },
]

const SHOP_NAV = [
  { to: '/admin/shops',        icon: '🏪', label: 'My Shop' },
  { to: '/admin/analytics',    icon: '📊', label: 'Analytics' },
  { to: '/admin/settings',     icon: '⚙️', label: 'Account' },
]

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [scanModalOpen, setScanModalOpen] = useState(false)
  const [assignModal, setAssignModal] = useState({ open: false, code: '' })
  const navigate = useNavigate()
  const { demoSignOut, isAdmin, isShopUser, session, shopName } = useAuth()

  const navItems = isAdmin ? ADMIN_NAV : SHOP_NAV

  async function handleLogout() {
    demoSignOut?.()
    await adminSignOut()
    toast.success('Signed out')
    navigate('/admin/login')
  }

  function handleCardDetected(code) {
    setScanModalOpen(false)
    setAssignModal({ open: true, code })
  }

  return (
    <div className="admin-layout">
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">📲</div>
          <span className="logo-text">NFC<span>Tap</span></span>
        </div>

        {/* Quick Scan Action (Admin only) */}
        {isAdmin && (
          <div style={{ padding: '0 0.85rem 1rem 0.85rem' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setScanModalOpen(true)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                fontSize: '0.85rem',
                padding: '0.65rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                boxShadow: '0 0 16px rgba(99,102,241,0.35)'
              }}
            >
              <Camera size={16} /> Scan Card to Assign
            </button>
          </div>
        )}

        <nav className="sidebar-nav">
          <span className="nav-section-label">
            {isShopUser ? (shopName || 'Shop Portal') : 'Main Navigation'}
          </span>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{
            padding: '0.55rem 0.75rem',
            marginBottom: '0.5rem',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-glass)',
            border: '1px solid var(--border)',
            fontSize: '0.73rem'
          }}>
            <div style={{ fontWeight: 700, color: isAdmin ? 'var(--accent)' : '#10b981', marginBottom: '0.15rem' }}>
              {isAdmin ? '🛡️ Master Admin' : '🏪 Shop Owner'}
            </div>
            <div style={{ color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {session?.user?.email}
            </div>
          </div>

          <button className="nav-item" onClick={handleLogout} style={{ width: '100%' }}>
            <span className="nav-icon">🚪</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">

        {/* Mobile top bar */}
        <header className="admin-topbar">
          <button
            className="hamburger"
            onClick={() => setSidebarOpen(v => !v)}
            aria-label="Toggle menu"
          >
            ☰
          </button>
          <span className="topbar-logo">NFC<span>Tap</span></span>

          {isAdmin && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setScanModalOpen(true)}
              style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem' }}
            >
              <Camera size={14} /> Scan
            </button>
          )}
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </div>

      {/* Universal Scanner Modal (Admin only) */}
      {isAdmin && scanModalOpen && (
        <ScanCardModal
          isOpen={scanModalOpen}
          onClose={() => setScanModalOpen(false)}
          onCardDetected={handleCardDetected}
        />
      )}

      {/* Universal Assign Modal (Admin only) */}
      {isAdmin && assignModal.open && (
        <AssignCardModal
          cardCode={assignModal.code}
          isOpen={assignModal.open}
          onClose={() => setAssignModal({ open: false, code: '' })}
          onAssigned={() => {
            navigate(0)
          }}
        />
      )}
    </div>
  )
}
