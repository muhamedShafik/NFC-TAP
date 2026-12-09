import { useState } from 'react'
import { SlidersHorizontal, Plus, X } from 'lucide-react'
import {
  PLATFORMS,
  PRESET_PLATFORM_KEYS,
  CUSTOM_ICONS,
  CUSTOM_ICON_KEYS,
  getPlatformMeta,
  isImageIconUrl,
} from '../../lib/platforms.jsx'
import ImageUploader from '../common/ImageUploader'
import toast from 'react-hot-toast'

export default function PlatformLinksEditor({ platforms, onChange }) {
  const [expandedIdx, setExpandedIdx] = useState(null)

  function addPreset(type) {
    if (platforms.find(p => p.type === type)) {
      toast.error(`${PLATFORMS[type]?.name} already added`)
      return
    }
    onChange([...platforms, { type, url: '', label: '', subtitle: '', icon: '' }])
  }

  function addCustomLink(preset = null) {
    const nextIdx = platforms.length
    const item = preset === 'menu'
      ? { type: 'custom', label: 'Menu Card', subtitle: 'View our digital menu', icon: 'menu', url: '' }
      : { type: 'custom', label: '', subtitle: '', icon: 'link', url: '' }
    onChange([...platforms, item])
    setExpandedIdx(nextIdx)
  }

  function removePlatform(idx) {
    onChange(platforms.filter((_, i) => i !== idx))
    if (expandedIdx === idx) setExpandedIdx(null)
    else if (expandedIdx !== null && expandedIdx > idx) setExpandedIdx(expandedIdx - 1)
  }

  function updateField(idx, field, val) {
    onChange(platforms.map((p, i) => i === idx ? { ...p, [field]: val } : p))
  }

  return (
    <div className="form-group" style={{ marginBottom: '1.25rem' }}>
      <label className="form-label">Review & Custom Links (Menu Card, Socials, etc.)</label>

      {platforms.length === 0 && (
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '0.4rem 0' }}>
          No links added yet. Add platforms or create a custom link like Menu Card below.
        </p>
      )}

      <div className="platform-list">
        {platforms.map((p, i) => {
          const meta = getPlatformMeta(p)
          const isCustom = p.type === 'custom'
          const isExpanded = expandedIdx === i

          return (
            <div className="platform-card-row" key={i}>
              <div className="platform-row">
                <button
                  type="button"
                  className="platform-row-icon-btn"
                  onClick={() => setExpandedIdx(isExpanded ? null : i)}
                  title="Customize title & icon/logo"
                >
                  <span className="platform-row-icon">{meta.icon}</span>
                </button>

                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                      {meta.name}
                    </span>
                    {isCustom && !p.label?.trim() && (
                      <span style={{ fontSize: '0.68rem', color: '#f59e0b' }}>(Set title)</span>
                    )}
                  </div>
                  <input
                    type="url"
                    value={p.url}
                    placeholder={isCustom ? 'https://... (or upload image below)' : meta.placeholder}
                    onChange={e => updateField(i, 'url', e.target.value)}
                    className="platform-url-input"
                  />
                </div>

                <button
                  type="button"
                  className={`platform-customize-btn ${isExpanded ? 'active' : ''}`}
                  onClick={() => setExpandedIdx(isExpanded ? null : i)}
                  title="Edit name, subtitle & icon/logo"
                >
                  <SlidersHorizontal size={14} />
                </button>

                <button
                  type="button"
                  className="platform-remove"
                  onClick={() => removePlatform(i)}
                  title="Remove link"
                >
                  <X size={15} />
                </button>
              </div>

              {isExpanded && (
                <div className="platform-custom-panel">
                  <div className="platform-custom-grid">
                    <div className="form-group">
                      <label className="form-label" style={{ fontSize: '0.68rem' }}>Button Title</label>
                      <input
                        className="form-input"
                        style={{ fontSize: '0.8rem', padding: '0.45rem 0.65rem' }}
                        value={p.label || ''}
                        onChange={e => updateField(i, 'label', e.target.value)}
                        placeholder={isCustom ? 'e.g. Menu Card' : PLATFORMS[p.type]?.name}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ fontSize: '0.68rem' }}>Subtitle (Optional)</label>
                      <input
                        className="form-input"
                        style={{ fontSize: '0.8rem', padding: '0.45rem 0.65rem' }}
                        value={p.subtitle || ''}
                        onChange={e => updateField(i, 'subtitle', e.target.value)}
                        placeholder={isCustom ? 'e.g. View our menu' : PLATFORMS[p.type]?.sub}
                      />
                    </div>
                  </div>

                  {/* Icon / Logo Selector */}
                  <div style={{ marginTop: '0.6rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.4rem' }}>
                      <span className="form-label" style={{ fontSize: '0.68rem', margin: 0 }}>
                        Icon or Custom Logo
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <ImageUploader
                          compact
                          value={isImageIconUrl(p.icon) ? p.icon : ''}
                          onChange={url => updateField(i, 'icon', url)}
                          folder="nfc-tap/link-icons"
                          buttonText="Upload Icon/Logo"
                        />
                        {isImageIconUrl(p.icon) && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem' }}
                            onClick={() => updateField(i, 'icon', isCustom ? 'menu' : '')}
                          >
                            Reset Icon
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="custom-icon-grid">
                      {CUSTOM_ICON_KEYS.map(key => {
                        const item = CUSTOM_ICONS[key]
                        const selected = p.icon === key
                        return (
                          <button
                            key={key}
                            type="button"
                            className={`custom-icon-btn ${selected ? 'selected' : ''}`}
                            onClick={() => updateField(i, 'icon', key)}
                            title={item.label}
                          >
                            <span className="custom-icon-svg">{item.icon}</span>
                            <span className="custom-icon-label">{item.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Optional: Upload image/menu photo directly as the target URL */}
                  <div style={{ marginTop: '0.65rem', paddingTop: '0.55rem', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      Linking to a Menu image/flyer? Upload it directly:
                    </span>
                    <ImageUploader
                      compact
                      value={p.url}
                      onChange={url => updateField(i, 'url', url)}
                      folder="nfc-tap/menus"
                      buttonText="Upload Menu Photo as Link"
                    />
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.75rem', marginBottom: '0.5rem' }}>
        Add platform or custom link:
      </p>
      <div className="platform-chips">
        {PRESET_PLATFORM_KEYS.map(key => {
          const p = PLATFORMS[key]
          const added = platforms.find(pl => pl.type === key)
          return (
            <button
              key={key}
              type="button"
              className={`platform-chip ${added ? 'chip-added' : ''}`}
              onClick={() => addPreset(key)}
              title={added ? 'Already added' : `Add ${p.name}`}
            >
              <span className="chip-icon">{p.icon}</span>
              {p.name}
              {added && <span style={{ marginLeft: '0.2rem', opacity: 0.5 }}>✓</span>}
            </button>
          )
        })}

        <button
          type="button"
          className="platform-chip platform-chip-highlight"
          onClick={() => addCustomLink('menu')}
          title="Add a Menu Card link with custom icon/logo"
        >
          <span className="chip-icon">{CUSTOM_ICONS.menu.icon}</span>
          + Menu Card
        </button>

        <button
          type="button"
          className="platform-chip platform-chip-highlight"
          onClick={() => addCustomLink()}
          title="Create any custom link with your own title and icon/logo"
        >
          <Plus size={14} />
          Custom Link
        </button>
      </div>
    </div>
  )
}
