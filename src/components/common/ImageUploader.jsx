import { useRef, useState } from 'react'
import { Upload, Trash2, Image as ImageIcon, Link2 } from 'lucide-react'
import { uploadImageToCloudinary } from '../../lib/cloudinary'
import toast from 'react-hot-toast'
import './ImageUploader.css'

export default function ImageUploader({
  label = 'Image',
  value = '',
  onChange,
  folder = 'nfc-tap',
  compact = false,
  buttonText = 'Upload Photo',
  placeholderIcon = '🏪',
}) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [uploadError, setUploadError] = useState('')

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setUploadError('')
    setUploading(true)
    try {
      const result = await uploadImageToCloudinary(file, { folder })
      onChange?.(result.url)
      toast.success('Photo uploaded to Cloudinary!')
    } catch (err) {
      const msg = err.message || 'Cloudinary upload failed'
      setUploadError(msg)
      toast.error(msg, { duration: 6000 })
    } finally {
      setUploading(false)
    }
  }

  if (compact) {
    return (
      <>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <button
          type="button"
          className="img-uploader-compact-btn"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          title="Select image to upload to Cloudinary"
        >
          {uploading ? <span className="spinner" style={{ width: 12, height: 12 }} /> : <Upload size={13} />}
          {uploading ? 'Uploading…' : buttonText}
        </button>
      </>
    )
  }

  return (
    <div className="img-uploader">
      {label && <label className="form-label">{label}</label>}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      <div className="img-uploader-box">
        <div className="img-uploader-thumb">
          {value ? (
            <img
              src={value}
              alt={label}
              onError={e => {
                e.currentTarget.style.display = 'none'
              }}
            />
          ) : (
            <span>{placeholderIcon || <ImageIcon size={20} />}</span>
          )}
        </div>

        <div className="img-uploader-info">
          <div className="img-uploader-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              style={{ fontSize: '0.76rem', padding: '0.35rem 0.7rem' }}
            >
              {uploading ? (
                <>
                  <span className="spinner" style={{ width: 13, height: 13 }} /> Uploading…
                </>
              ) : (
                <>
                  <Upload size={14} /> {value ? 'Change Photo' : buttonText}
                </>
              )}
            </button>

            {value && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onChange?.('')}
                disabled={uploading}
                style={{ fontSize: '0.75rem', padding: '0.35rem 0.55rem', color: 'var(--danger)' }}
                title="Remove photo"
              >
                <Trash2 size={13} />
              </button>
            )}

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowUrlInput(v => !v)}
              style={{ fontSize: '0.72rem', padding: '0.3rem 0.5rem', marginLeft: 'auto' }}
              title="View or edit image URL"
            >
              <Link2 size={13} /> {showUrlInput ? 'Hide URL' : 'URL'}
            </button>
          </div>

          <div className="img-uploader-url-preview" title={value || 'No image uploaded yet'}>
            {value ? value : 'Upload a photo — saved automatically to Cloudinary'}
          </div>
        </div>
      </div>

      {showUrlInput && (
        <input
          className="form-input"
          type="url"
          value={value}
          onChange={e => onChange?.(e.target.value)}
          placeholder="https://res.cloudinary.com/..."
          style={{ fontSize: '0.8rem' }}
        />
      )}

      {uploadError && (
        <p style={{ fontSize: '0.75rem', color: 'var(--danger)', margin: 0, lineHeight: 1.4 }}>
          ⚠️ {uploadError}
        </p>
      )}
    </div>
  )
}
