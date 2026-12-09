import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { createShop, updateShop, slugify } from '../../lib/api'
import { useAuth } from '../../contexts/AuthContext'
import { SWATCHES } from '../../lib/platforms.jsx'
import ImageUploader from '../common/ImageUploader'
import PlatformLinksEditor from './PlatformLinksEditor'
import toast from 'react-hot-toast'
import './ShopModal.css'

export default function ShopModal({ shop, onClose, onSaved }) {
  const isEdit = !!shop
  const { isAdmin } = useAuth()
  const [name, setName] = useState(shop?.name || '')
  const [slug, setSlug] = useState(shop?.slug || (shop ? slugify(shop.name) : ''))
  const [customSlug] = useState(false)
  const [tagline, setTagline] = useState(shop?.tagline || '')
  const [logo, setLogo] = useState(shop?.logo || shop?.logo_url || '')
  const [color, setColor] = useState(shop?.cover_color || '#6c63ff')
  const [email, setEmail] = useState(shop?.email || '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [platforms, setPlatforms] = useState(
    shop?.platforms?.map(p => ({
      type: p.type,
      url: p.url || '',
      label: p.label || '',
      subtitle: p.subtitle || '',
      icon: p.icon || '',
    })) || []
  )
  const [saving, setSaving] = useState(false)

  function handleNameChange(e) {
    const val = e.target.value
    setName(val)
    if (!customSlug) {
      setSlug(slugify(val))
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) { toast.error('Shop name is required'); return }

    const cleanEmail = email.trim().toLowerCase()
    const cleanPass = password.trim()

    if (!isEdit) {
      if (!cleanEmail || !cleanEmail.includes('@')) {
        toast.error('Valid shop login email is required')
        return
      }
      if (cleanPass.length < 6) {
        toast.error('Shop login password must be at least 6 characters')
        return
      }
    } else {
      if (cleanEmail && !cleanEmail.includes('@')) {
        toast.error('Please enter a valid email address')
        return
      }
      if (cleanPass && cleanPass.length < 6) {
        toast.error('New password must be at least 6 characters')
        return
      }
      if (cleanPass && !cleanEmail) {
        toast.error('Please enter a login email before setting a password')
        return
      }
    }

    const activePlatforms = platforms.filter(p => p.url.trim())
    const unnamedCustom = activePlatforms.find(p => p.type === 'custom' && !p.label?.trim())
    if (unnamedCustom) {
      toast.error('Please enter a button title for your custom link (e.g. Menu Card)')
      return
    }

    setSaving(true)
    try {
      const cleanSlug = (slug || slugify(name.trim())).trim()
      const payload = {
        name: name.trim(),
        slug: cleanSlug,
        tagline: tagline.trim(),
        logo: logo.trim(),
        cover_color: color,
        platforms: activePlatforms,
      }

      if (isAdmin) {
        payload.email = cleanEmail || null
      }
      if (cleanPass) {
        payload.password = cleanPass
      }

      if (isEdit) {
        await updateShop(shop.id, payload)
        toast.success('Shop & review URL updated!')
      } else {
        await createShop(payload)
        toast.success('Shop created with owner login!')
      }
      onSaved()
      onClose()
    } catch (err) {
      toast.error(err.message || 'Failed to save shop')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? 'Edit Shop' : 'Add New Shop'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Basic Info */}
          <div className="modal-grid">
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Shop Name *</label>
              <input
                className="form-input"
                value={name}
                onChange={handleNameChange}
                placeholder="e.g. Brew Coffee House"
                required
              />
              <div style={{ marginTop: '0.45rem', fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                <span>🔗 Live Review Link:</span>
                <code style={{ background: 'var(--bg-glass)', color: 'var(--accent)', padding: '0.15rem 0.45rem', borderRadius: 4, fontWeight: 600 }}>
                  /r/{slug || slugify(name) || 'shop-name'}
                </code>
              </div>
            </div>

            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Tagline</label>
              <input className="form-input" value={tagline}
                onChange={e => setTagline(e.target.value)}
                placeholder="Best Coffee in Town" />
            </div>

            <div style={{ gridColumn: '1/-1' }}>
              <ImageUploader
                label="Shop Logo (Cloudinary)"
                value={logo}
                onChange={setLogo}
                folder="nfc-tap/shop-logos"
                buttonText="Upload Shop Logo"
              />
            </div>
          </div>

          {/* Shop Owner Login Credentials */}
          <div style={{
            marginTop: '1rem',
            padding: '0.9rem 1rem',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(108, 99, 255, 0.06)',
            border: '1px solid rgba(108, 99, 255, 0.22)'
          }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '0.65rem', letterSpacing: '0.03em', textTransform: 'uppercase' }}>
              🔐 Shop Owner Login Access
            </div>
            <div className="modal-grid">
              <div className="form-group">
                <label className="form-label">Owner Email {!isEdit && '*'}</label>
                <input
                  className="form-input"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="owner@shop.com"
                  required={!isEdit}
                  disabled={isEdit && !isAdmin}
                  title={isEdit && !isAdmin ? 'Contact admin to change your login email' : undefined}
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  {isEdit ? 'New Password (Optional)' : 'Owner Password *'}
                </label>
                <div className="password-input-wrapper">
                  <input
                    className="form-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={isEdit ? 'Keep current password' : 'Min. 6 characters'}
                    minLength={isEdit ? undefined : 6}
                    required={!isEdit}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="password-toggle-btn"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>
            </div>
            <p style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              {isEdit
                ? 'The shop owner uses these credentials to sign in and edit only this shop and its review links.'
                : 'The shop owner can sign in with this email & password to edit only their own shop and links.'}
            </p>
          </div>

          {/* Brand Color */}
          <div className="form-group" style={{ marginTop: '1rem', marginBottom: '1.25rem' }}>
            <label className="form-label">Brand Color</label>
            <div className="color-row">
              {SWATCHES.map(c => (
                <button
                  type="button"
                  key={c}
                  className={`color-swatch ${color === c ? 'selected' : ''}`}
                  style={{ background: c }}
                  onClick={() => setColor(c)}
                />
              ))}
              <input type="color" value={color}
                onChange={e => setColor(e.target.value)}
                className="color-native"
                title="Custom color" />
            </div>
            {/* Preview strip */}
            <div className="color-preview" style={{ background: color }} />
          </div>

          {/* Platform & Custom Links */}
          <PlatformLinksEditor platforms={platforms} onChange={setPlatforms} />

          {/* Actions */}
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <><span className="spinner" />{isEdit ? 'Saving…' : 'Creating…'}</> : isEdit ? '💾 Save Changes' : '🏪 Create Shop'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
