import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import {
  getShops,
  getShopById,
  getRawCards,
  deleteShop,
  toggleShopActive,
  getShopAnalytics,
  getShopSlug,
  slugify,
  isShopAuthColumnsAvailable,
  isPlatformCustomColumnsAvailable
} from '../../lib/api'
import { getPlatformMeta } from '../../lib/platforms.jsx'
import { useAuth } from '../../contexts/AuthContext'
import ShopModal from '../../components/admin/ShopModal'
import QRModal from '../../components/admin/QRModal'
import DeleteModal from '../../components/admin/DeleteModal'
import ScanCardModal from '../../components/admin/ScanCardModal'
import AssignCardModal from '../../components/admin/AssignCardModal'
import { Camera, AlertTriangle, Copy, Check } from 'lucide-react'
import './ShopsPage.css'

const SHOP_AUTH_SQL = `ALTER TABLE shops ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS password TEXT;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS slug TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS shops_email_unique_idx ON shops (LOWER(email)) WHERE email IS NOT NULL AND email <> '';
ALTER TABLE platforms ADD COLUMN IF NOT EXISTS label TEXT;
ALTER TABLE platforms ADD COLUMN IF NOT EXISTS subtitle TEXT;
ALTER TABLE platforms ADD COLUMN IF NOT EXISTS icon TEXT;
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE shops DISABLE ROW LEVEL SECURITY;
ALTER TABLE platforms DISABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings DISABLE ROW LEVEL SECURITY;`

function getReviewUrl(shop) {
  if (shop?.card_code) {
    return `${window.location.origin}/c/${shop.card_code}`
  }
  const slug = getShopSlug(shop)
  return `${window.location.origin}/r/${slug}`
}

export default function ShopsPage() {
  const { isAdmin, isShopUser, shopId, supabaseConfigured } = useAuth()
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [shopModal, setShopModal] = useState({ open: false, shop: null })
  const [qrModal, setQrModal] = useState({ open: false, shop: null })
  const [deleteModal, setDeleteModal] = useState({ open: false, shop: null, deleting: false })
  const [scanModalOpen, setScanModalOpen] = useState(false)
  const [assignModal, setAssignModal] = useState({ open: false, code: '' })
  const [stats, setStats] = useState({ taps: 0, clicks: 0 })
  const [authColumnsReady, setAuthColumnsReady] = useState(true)
  const [copiedSql, setCopiedSql] = useState(false)

  const loadShops = useCallback(async () => {
    setLoading(true)
    try {
      let data = []
      if (isShopUser && shopId) {
        const myShop = await getShopById(shopId)
        let cardCode = null
        try {
          const cards = await getRawCards()
          const assigned = cards.find(c =>
            c.status === 'assigned' && (
              c.shop_id === myShop.id ||
              c.shop_id === myShop.slug ||
              (c.shop_name && slugify(c.shop_name) === slugify(myShop.name))
            )
          )
          cardCode = assigned?.code || null
        } catch {}
        data = [{ ...myShop, card_code: cardCode }]
      } else {
        if (isAdmin && supabaseConfigured) {
          const [authReady, platReady] = await Promise.all([
            isShopAuthColumnsAvailable(),
            isPlatformCustomColumnsAvailable(),
          ])
          setAuthColumnsReady(authReady && platReady)
        }
        data = await getShops()
      }

      setShops(data)

      // Aggregate stats for visible shop(s)
      let taps = 0, clicks = 0
      for (const s of data) {
        const a = await getShopAnalytics(s.id)
        taps += a.taps
        clicks += Object.values(a.clicks).reduce((acc, v) => acc + v, 0)
      }
      setStats({ taps, clicks })
    } catch {
      toast.error('Failed to load shops')
    } finally {
      setLoading(false)
    }
  }, [isAdmin, isShopUser, shopId, supabaseConfigured])

  useEffect(() => { loadShops() }, [loadShops])

  function copyShopAuthSql() {
    navigator.clipboard.writeText(SHOP_AUTH_SQL)
    setCopiedSql(true)
    toast.success('SQL copied! Run it in Supabase SQL Editor.')
    setTimeout(() => setCopiedSql(false), 3000)
  }

  function handleDelete(shop) {
    if (!isAdmin) return
    setDeleteModal({ open: true, shop, deleting: false })
  }

  async function confirmDelete() {
    if (!isAdmin || !deleteModal.shop) return
    setDeleteModal(prev => ({ ...prev, deleting: true }))
    try {
      await deleteShop(deleteModal.shop.id)
      toast.success(`"${deleteModal.shop.name}" deleted successfully`)
      setDeleteModal({ open: false, shop: null, deleting: false })
      loadShops()
    } catch {
      toast.error('Failed to delete shop')
      setDeleteModal(prev => ({ ...prev, deleting: false }))
    }
  }

  async function handleToggle(shop) {
    if (!isAdmin) return
    try {
      await toggleShopActive(shop.id, !shop.active)
      toast.success(shop.active ? 'Shop deactivated' : 'Shop activated')
      loadShops()
    } catch {
      toast.error('Failed to update')
    }
  }

  function copyUrl(shop) {
    navigator.clipboard.writeText(getReviewUrl(shop))
    toast.success('Review URL copied!')
  }

  const filtered = isShopUser
    ? shops
    : shops.filter(s => s.name.toLowerCase().includes(search.toLowerCase()))

  const singleShop = isShopUser ? shops[0] : null

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>{isShopUser ? 'My Shop' : 'Shops'}</h1>
          <p>
            {isShopUser
              ? 'Edit your shop profile, review platform links, and QR code'
              : 'Manage your NFC review cards & shop owner logins'}
          </p>
        </div>
        {isAdmin && (
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setScanModalOpen(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <Camera size={16} /> Scan Card to Assign
            </button>
            <button className="btn btn-primary" onClick={() => setShopModal({ open: true, shop: null })}>
              + Add Shop
            </button>
          </div>
        )}
      </div>

      {/* Supabase DB Migration Banner (Admin only, when email/password columns missing) */}
      {isAdmin && supabaseConfigured && !authColumnsReady && (
        <div style={{
          background: 'rgba(245, 158, 11, 0.08)',
          border: '1px solid rgba(245, 158, 11, 0.35)',
          borderRadius: 'var(--radius-md)',
          padding: '1.1rem 1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.7rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h4 style={{ margin: '0 0 0.25rem 0', color: '#f59e0b', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={18} /> Supabase Database Update Required
              </h4>
              <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Run this SQL in Supabase SQL Editor to enable shop owner logins, custom links (Menu Card), and shared Cloudinary settings.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={copyShopAuthSql}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap' }}
            >
              {copiedSql ? <Check size={14} /> : <Copy size={14} />}
              {copiedSql ? 'Copied SQL!' : 'Copy Supabase SQL'}
            </button>
          </div>
          <pre style={{
            margin: 0,
            padding: '0.65rem 0.85rem',
            background: 'rgba(0,0,0,0.4)',
            borderRadius: 6,
            fontSize: '0.75rem',
            fontFamily: 'monospace',
            color: '#38bdf8',
            overflowX: 'auto',
            border: '1px solid rgba(255,255,255,0.06)'
          }}>
{SHOP_AUTH_SQL}
          </pre>
        </div>
      )}

      {/* Stats */}
      <div className="stats-grid">
        {(isShopUser ? [
          { icon: '🔗', label: 'Review Links',    value: singleShop?.platforms?.length || 0 },
          { icon: singleShop?.active ? '✅' : '⏸', label: 'Shop Status', value: singleShop?.active ? 'Active' : 'Inactive' },
          { icon: '👆', label: 'Total Taps',      value: stats.taps },
          { icon: '✨', label: 'Platform Clicks', value: stats.clicks },
        ] : [
          { icon: '🏪', label: 'Total Shops',    value: shops.length },
          { icon: '✅', label: 'Active Cards',    value: shops.filter(s => s.active).length },
          { icon: '👆', label: 'Total Taps',      value: stats.taps },
          { icon: '🔗', label: 'Platform Clicks', value: stats.clicks },
        ]).map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search (Admin only) */}
      {isAdmin && (
        <div className="shops-toolbar">
          <div className="search-bar">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search shops…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <span className="shops-count">{filtered.length} shop{filtered.length !== 1 ? 's' : ''}</span>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🏪</div>
          <h3>{search ? 'No shops found' : 'No shops yet'}</h3>
          <p>{search ? 'Try a different name.' : isAdmin ? 'Click "Add Shop" to create your first NFC review card.' : 'Your shop profile could not be found.'}</p>
          {isAdmin && !search && (
            <button className="btn btn-primary" style={{ marginTop: '1rem' }}
              onClick={() => setShopModal({ open: true, shop: null })}>
              + Add First Shop
            </button>
          )}
        </div>
      ) : (
        <div className="shops-grid">
          {filtered.map(shop => (
            <ShopCard
              key={shop.id}
              shop={shop}
              isAdmin={isAdmin}
              onEdit={() => setShopModal({ open: true, shop })}
              onDelete={() => handleDelete(shop)}
              onToggle={() => handleToggle(shop)}
              onQR={() => setQrModal({ open: true, shop })}
              onCopyUrl={() => copyUrl(shop)}
              onPreview={() => window.open(getReviewUrl(shop), '_blank')}
              onAssignCard={() => setScanModalOpen(true)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      {shopModal.open && (
        <ShopModal
          shop={shopModal.shop}
          onClose={() => setShopModal({ open: false, shop: null })}
          onSaved={loadShops}
        />
      )}
      {qrModal.open && (
        <QRModal
          shop={qrModal.shop}
          url={getReviewUrl(qrModal.shop)}
          onClose={() => setQrModal({ open: false, shop: null })}
        />
      )}
      {isAdmin && deleteModal.open && (
        <DeleteModal
          shop={deleteModal.shop}
          deleting={deleteModal.deleting}
          onConfirm={confirmDelete}
          onClose={() => !deleteModal.deleting && setDeleteModal({ open: false, shop: null, deleting: false })}
        />
      )}

      {isAdmin && scanModalOpen && (
        <ScanCardModal
          isOpen={scanModalOpen}
          onClose={() => setScanModalOpen(false)}
          onCardDetected={(code) => {
            setScanModalOpen(false)
            setAssignModal({ open: true, code })
          }}
        />
      )}

      {isAdmin && assignModal.open && (
        <AssignCardModal
          cardCode={assignModal.code}
          isOpen={assignModal.open}
          onClose={() => setAssignModal({ open: false, code: '' })}
          onAssigned={() => loadShops()}
        />
      )}
    </div>
  )
}

function ShopCard({ shop, isAdmin, onEdit, onDelete, onToggle, onQR, onCopyUrl, onPreview, onAssignCard }) {
  const platforms = shop.platforms || []
  const hasCard = Boolean(shop.card_code)
  const displayUrl = hasCard ? `/c/${shop.card_code}` : `/r/${getShopSlug(shop)}`

  return (
    <div className="shop-card">
      <div className="shop-card-banner" style={{ background: shop.cover_color || '#6c63ff' }} />
      <div className="shop-card-body">
        <div className="shop-card-header">
          <div className="shop-logo">
            {(shop.logo || shop.logo_url)
              ? <img src={shop.logo || shop.logo_url} alt={shop.name} onError={e => { e.target.style.display = 'none'; e.target.parentNode.textContent = '🏪' }} />
              : '🏪'}
          </div>
          <div className="shop-meta">
            <div className="shop-name">{shop.name}</div>
            <div className="shop-tagline">{shop.tagline || <span style={{ color: 'var(--text-muted)' }}>No tagline</span>}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.3rem' }}>
              <span className={`badge ${shop.active ? 'badge-success' : 'badge-warning'}`}>
                {shop.active ? '● Active' : '○ Inactive'}
              </span>
              {shop.email && (
                <span className="badge badge-muted" title={`Owner Login: ${shop.email}`}>
                  📧 {shop.email}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Physical Card / QR Standee Association */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.45rem 0.65rem',
          borderRadius: 'var(--radius-sm)',
          background: hasCard ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.03)',
          border: hasCard ? '1px solid rgba(99,102,241,0.25)' : '1px dashed var(--border)',
          fontSize: '0.78rem',
          margin: '0.65rem 0 0.5rem 0'
        }}>
          {hasCard ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span>💳</span>
              <span style={{ color: 'var(--text-muted)' }}>Card:</span>
              <strong style={{ color: 'var(--accent)', fontFamily: 'monospace' }}>{shop.card_code}</strong>
            </div>
          ) : (
            <span style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.75rem' }}>No physical card linked</span>
          )}

          {hasCard ? (
            <span className="badge" style={{ fontSize: '0.68rem', background: 'rgba(16,185,129,0.15)', color: '#10b981' }}>
              Permanent QR
            </span>
          ) : isAdmin ? (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '0.72rem', padding: '0.15rem 0.45rem' }}
              onClick={onAssignCard}
              title="Scan or assign a physical card to this shop"
            >
              + Link Card
            </button>
          ) : null}
        </div>

        {/* Platforms */}
        <div className="shop-platforms">
          {platforms.length === 0
            ? <span className="platform-pill muted">No platforms</span>
            : platforms.slice(0, 4).map((p, idx) => (
                <span key={p.id || idx} className="platform-pill">{getPlatformMeta(p).name}</span>
              ))}
          {platforms.length > 4 && <span className="platform-pill">+{platforms.length - 4}</span>}
        </div>

        {/* URL Row */}
        <div className="shop-url-row">
          <span className="shop-url-text" title={displayUrl}>
            {displayUrl}
          </span>
          <button className="btn btn-ghost btn-sm btn-icon" onClick={onCopyUrl} title="Copy QR Link">📋</button>
        </div>

        {/* Actions */}
        <div className="shop-actions">
          <button className="btn btn-ghost btn-sm" onClick={onQR} title="View & Download QR Code">🔳 QR</button>
          <button className="btn btn-ghost btn-sm" onClick={onEdit}>✏️ Edit</button>
          <button className="btn btn-ghost btn-sm" onClick={onPreview}>👁 Preview</button>
          {isAdmin && (
            <>
              <button className="btn btn-ghost btn-sm btn-icon" onClick={onToggle}
                title={shop.active ? 'Deactivate' : 'Activate'}>
                {shop.active ? '⏸' : '▶️'}
              </button>
              <button className="btn btn-danger btn-sm btn-icon" onClick={onDelete} title="Delete">🗑</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
