import { supabase, supabaseConfigured } from './supabase'

const LOCAL_CLOUDINARY_KEY = 'nfc_cloudinary_config'

export function getEnvCloudinaryConfig() {
  return {
    cloudName: (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '').trim(),
    uploadPreset: (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim(),
    folder: (import.meta.env.VITE_CLOUDINARY_FOLDER || 'nfc-tap').trim() || 'nfc-tap',
  }
}

export function getLocalCloudinaryConfig() {
  const env = getEnvCloudinaryConfig()
  try {
    const raw = localStorage.getItem(LOCAL_CLOUDINARY_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        cloudName: (parsed.cloudName || env.cloudName || '').trim(),
        uploadPreset: (parsed.uploadPreset || env.uploadPreset || '').trim(),
        folder: (parsed.folder || env.folder || 'nfc-tap').trim() || 'nfc-tap',
        source: parsed.cloudName && parsed.uploadPreset ? 'settings' : 'env',
      }
    }
  } catch {}
  return {
    ...env,
    source: env.cloudName && env.uploadPreset ? 'env' : 'none',
  }
}

export async function getCloudinaryConfig() {
  const local = getLocalCloudinaryConfig()
  if (local.cloudName && local.uploadPreset) {
    return local
  }

  if (supabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('app_settings')
        .select('value')
        .eq('key', 'cloudinary')
        .maybeSingle()

      if (!error && data?.value?.cloudName && data?.value?.uploadPreset) {
        const synced = {
          cloudName: data.value.cloudName.trim(),
          uploadPreset: data.value.uploadPreset.trim(),
          folder: (data.value.folder || 'nfc-tap').trim() || 'nfc-tap',
          source: 'supabase',
        }
        localStorage.setItem(LOCAL_CLOUDINARY_KEY, JSON.stringify(synced))
        return synced
      }
    } catch {}
  }

  return local
}

export async function saveCloudinaryConfig({ cloudName, uploadPreset, folder = 'nfc-tap' }) {
  const clean = {
    cloudName: (cloudName || '').trim(),
    uploadPreset: (uploadPreset || '').trim(),
    folder: (folder || 'nfc-tap').trim() || 'nfc-tap',
  }

  if (!clean.cloudName || !clean.uploadPreset) {
    throw new Error('Both Cloudinary Cloud Name and Unsigned Upload Preset are required')
  }

  localStorage.setItem(LOCAL_CLOUDINARY_KEY, JSON.stringify(clean))

  let syncedToSupabase = false
  if (supabaseConfigured) {
    try {
      const { error } = await supabase
        .from('app_settings')
        .upsert({
          key: 'cloudinary',
          value: clean,
          updated_at: new Date().toISOString(),
        })
      if (!error) syncedToSupabase = true
    } catch {}
  }

  return { ...clean, syncedToSupabase }
}

export function clearLocalCloudinaryConfig() {
  localStorage.removeItem(LOCAL_CLOUDINARY_KEY)
}

export async function uploadImageToCloudinary(file, options = {}) {
  if (!file) throw new Error('No image file selected')
  if (!file.type?.startsWith('image/')) {
    throw new Error('Please select a valid image file (PNG, JPG, WebP, SVG)')
  }

  const maxBytes = (options.maxSizeMB || 10) * 1024 * 1024
  if (file.size > maxBytes) {
    throw new Error(`Image size must be under ${options.maxSizeMB || 10}MB`)
  }

  const config = await getCloudinaryConfig()
  if (!config.cloudName || !config.uploadPreset) {
    throw new Error('Cloudinary is not configured. Ask Admin to set Cloud Name & Upload Preset in Settings.')
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', config.uploadPreset)
  if (options.folder || config.folder) {
    formData.append('folder', options.folder || config.folder)
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`
  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok || !data.secure_url) {
    const rawMsg = data?.error?.message || 'Failed to upload image to Cloudinary'
    if (rawMsg.toLowerCase().includes('whitelisted for unsigned uploads')) {
      throw new Error(
        `Cloudinary preset "${config.uploadPreset}" is Signed. In Cloudinary → Settings → Upload → Upload presets, set "${config.uploadPreset}" to Unsigned (or create a new Unsigned preset and update VITE_CLOUDINARY_UPLOAD_PRESET).`
      )
    }
    throw new Error(rawMsg)
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    width: data.width,
    height: data.height,
  }
}
