import { supabase, supabaseConfigured } from './supabase'

// Initial seed data for demo mode
const INITIAL_DEMO_SHOPS = [
  {
    id: 'bella-coffee-cafe',
    name: 'Bella Coffee & Bakery',
    tagline: 'Artisan hand-crafted coffee, fresh sourdough & desserts',
    logo_url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=160&q=80',
    cover_color: '#f59e0b',
    active: true,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    platforms: [
      { id: 'p1', type: 'google', url: 'https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4', sort_order: 0 },
      { id: 'p2', type: 'instagram', url: 'https://instagram.com/bellacoffee', sort_order: 1 },
      { id: 'p3', type: 'facebook', url: 'https://facebook.com/bellacoffee', sort_order: 2 },
      { id: 'p4', type: 'whatsapp', url: 'https://wa.me/15551234567', sort_order: 3 },
    ]
  },
  {
    id: 'apex-fitness-club',
    name: 'Apex Fitness Club',
    tagline: '24/7 Premium Gym, Crossfit Training & Personal Coaching',
    logo_url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=160&q=80',
    cover_color: '#6c63ff',
    active: true,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    platforms: [
      { id: 'p5', type: 'google', url: 'https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY5', sort_order: 0 },
      { id: 'p6', type: 'instagram', url: 'https://instagram.com/apexfitness', sort_order: 1 },
      { id: 'p7', type: 'whatsapp', url: 'https://wa.me/15559876543', sort_order: 2 },
    ]
  },
  {
    id: 'spice-symphony-bistro',
    name: 'Spice Symphony Bistro',
    tagline: 'Authentic Indian Curry, Tandoori & Craft Cocktails',
    logo_url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=160&q=80',
    cover_color: '#ef4444',
    active: true,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    platforms: [
      { id: 'p8', type: 'google', url: 'https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY6', sort_order: 0 },
      { id: 'p9', type: 'zomato', url: 'https://zomato.com/spicesymphony', sort_order: 1 },
      { id: 'p10', type: 'tripadvisor', url: 'https://tripadvisor.com', sort_order: 2 },
      { id: 'p11', type: 'instagram', url: 'https://instagram.com/spicesymphony', sort_order: 3 },
    ]
  }
]

function getLocalShops() {
  const data = localStorage.getItem('nfc_local_shops')
  if (!data) {
    localStorage.setItem('nfc_local_shops', JSON.stringify(INITIAL_DEMO_SHOPS))
    return INITIAL_DEMO_SHOPS
  }
  try {
    return JSON.parse(data)
  } catch {
    return INITIAL_DEMO_SHOPS
  }
}

function saveLocalShops(shops) {
  localStorage.setItem('nfc_local_shops', JSON.stringify(shops))
}

function getLocalAnalytics() {
  const data = localStorage.getItem('nfc_local_analytics')
  if (!data) {
    const seed = [
      { shop_id: 'bella-coffee-cafe', event_type: 'tap', created_at: new Date().toISOString() },
      { shop_id: 'bella-coffee-cafe', event_type: 'click', platform: 'google', created_at: new Date().toISOString() },
      { shop_id: 'bella-coffee-cafe', event_type: 'click', platform: 'instagram', created_at: new Date().toISOString() },
      { shop_id: 'apex-fitness-club', event_type: 'tap', created_at: new Date().toISOString() },
      { shop_id: 'apex-fitness-club', event_type: 'click', platform: 'google', created_at: new Date().toISOString() },
    ]
    localStorage.setItem('nfc_local_analytics', JSON.stringify(seed))
    return seed
  }
  try {
    return JSON.parse(data)
  } catch {
    return []
  }
}

function saveLocalAnalytics(analytics) {
  localStorage.setItem('nfc_local_analytics', JSON.stringify(analytics))
}

// ===================== HELPER FUNCTIONS =====================
export function slugify(text) {
  if (!text) return 'shop'
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')     // Remove non-word chars except spaces and hyphens
    .replace(/[\s_-]+/g, '-')     // Replace spaces, underscores with a single hyphen
    .replace(/^-+|-+$/g, '')      // Trim leading/trailing hyphens
}

export function getShopSlug(shop) {
  if (!shop) return ''
  if (typeof shop === 'string') return slugify(shop)
  return shop.slug || slugify(shop.name) || shop.id
}

// ===================== PASSWORD HASHING (SHA-256) =====================
function sha256Hex(message) {
  const utf8 = new TextEncoder().encode(message)
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ])
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ])
  const bitLen = utf8.length * 8
  const paddedLen = Math.ceil((utf8.length + 9) / 64) * 64
  const padded = new Uint8Array(paddedLen)
  padded.set(utf8)
  padded[utf8.length] = 0x80
  const view = new DataView(padded.buffer)
  view.setUint32(paddedLen - 4, bitLen >>> 0, false)
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false)

  const W = new Uint32Array(64)
  const rotr = (x, n) => (x >>> n) | (x << (32 - n))
  for (let i = 0; i < paddedLen; i += 64) {
    for (let t = 0; t < 16; t++) W[t] = view.getUint32(i + t * 4, false)
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(W[t - 15], 7) ^ rotr(W[t - 15], 18) ^ (W[t - 15] >>> 3)
      const s1 = rotr(W[t - 2], 17) ^ rotr(W[t - 2], 19) ^ (W[t - 2] >>> 10)
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0
    }
    let [a, b, c, d, e, f, g, h] = H
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const ch = (e & f) ^ (~e & g)
      const temp1 = (h + S1 + ch + K[t] + W[t]) >>> 0
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const temp2 = (S0 + maj) >>> 0
      h = g; g = f; f = e; e = (d + temp1) >>> 0
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0
  }
  return Array.from(H).map(x => x.toString(16).padStart(8, '0')).join('')
}

function hashPassword(plainPassword) {
  const bytes = new Uint8Array(8)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < 8; i++) bytes[i] = Math.floor(Math.random() * 256)
  }
  const salt = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('')
  return `sha256$${salt}$${sha256Hex(`${salt}:${plainPassword}`)}`
}

function verifyPassword(plainPassword, storedPassword) {
  if (!storedPassword || !plainPassword) return false
  if (storedPassword.startsWith('sha256$')) {
    const parts = storedPassword.split('$')
    if (parts.length !== 3) return false
    const [, salt, expectedHash] = parts
    return sha256Hex(`${salt}:${plainPassword}`) === expectedHash
  }
  // Fallback for manually seeded plaintext passwords in DB
  return plainPassword === storedPassword
}

function stripPassword(shop) {
  if (!shop) return shop
  const { password: _pw, ...safeShop } = shop
  return safeShop
}

export async function isShopAuthColumnsAvailable() {
  if (!supabaseConfigured) return true
  try {
    const { error } = await supabase.from('shops').select('id, email, password').limit(1)
    return !error
  } catch {
    return false
  }
}

export async function isPlatformCustomColumnsAvailable() {
  if (!supabaseConfigured) return true
  try {
    const { error } = await supabase.from('platforms').select('id, label, subtitle, icon').limit(1)
    return !error
  } catch {
    return false
  }
}

function buildPlatformRows(shopId, platforms, includeCustom = true) {
  return (platforms || []).map((p, i) => {
    const base = {
      shop_id: shopId,
      type: p.type,
      url: p.url,
      sort_order: i,
    }
    if (!includeCustom) return base
    return {
      ...base,
      label: p.label?.trim() || null,
      subtitle: p.subtitle?.trim() || null,
      icon: p.icon?.trim() || null,
    }
  })
}

async function insertPlatformsToSupabase(shopId, platforms) {
  if (!platforms || platforms.length === 0) return
  const rows = buildPlatformRows(shopId, platforms, true)
  const { error } = await supabase.from('platforms').insert(rows)
  if (!error) return

  const msg = (error.message || '').toLowerCase()
  const missingCustomCol = msg.includes('label') || msg.includes('subtitle') || msg.includes('icon')
  if (missingCustomCol) {
    const usesCustomFields = platforms.some(p => p.label?.trim() || p.subtitle?.trim() || p.icon?.trim())
    if (usesCustomFields) {
      throw new Error('Database is missing custom link columns (label, subtitle, icon) on platforms table. Run the Supabase SQL migration first.')
    }
    const { error: fallbackErr } = await supabase.from('platforms').insert(buildPlatformRows(shopId, platforms, false))
    if (fallbackErr) {
      console.error('Supabase platforms insert fallback error:', fallbackErr)
    }
    return
  }
  console.error('Supabase platforms insert error:', error)
}

export async function checkShopEmailAvailable(email, excludeShopId = null) {
  const cleanEmail = (email || '').trim().toLowerCase()
  if (!cleanEmail) return true
  if (cleanEmail === MASTER_EMAIL) {
    throw new Error('This email is reserved for the Master Admin account')
  }

  if (supabaseConfigured) {
    const { data, error } = await supabase
      .from('shops')
      .select('id, email')
      .ilike('email', cleanEmail)
    if (!error && data) {
      const conflict = data.find(s => s.id !== excludeShopId)
      if (conflict) {
        throw new Error('This email is already assigned to another shop')
      }
      return true
    }
  }

  const localConflict = getLocalShops().find(
    s => s.id !== excludeShopId && s.email?.trim().toLowerCase() === cleanEmail
  )
  if (localConflict) {
    throw new Error('This email is already assigned to another shop')
  }
  return true
}

// ===================== SHOPS =====================
export async function getRawShops() {
  if (supabaseConfigured) {
    const { data, error } = await supabase
      .from('shops')
      .select('*, platforms(*)')
      .order('created_at', { ascending: false })
    if (error) {
      console.error('❌ Supabase getShops failed:', error)
      throw new Error(error.message || 'Failed to load shops from database')
    }
    return (data || []).map(s => stripPassword({
      ...s,
      slug: s.slug || slugify(s.name) || s.id
    }))
  }
  return getLocalShops().map(s => stripPassword({
    ...s,
    slug: s.slug || slugify(s.name) || s.id
  }))
}

export async function getShops() {
  const shopList = await getRawShops()
  try {
    const cards = await getRawCards()
    return shopList.map(shop => {
      const assignedCard = cards.find(c =>
        c.status === 'assigned' && (
          c.shop_id === shop.id ||
          c.shop_id === shop.slug ||
          (c.shop_name && slugify(c.shop_name) === slugify(shop.name))
        )
      )
      return {
        ...shop,
        card: assignedCard || null,
        card_code: assignedCard ? assignedCard.code : null
      }
    })
  } catch {
    return shopList
  }
}

export async function getShopById(idOrSlug) {
  const cleanKey = (idOrSlug || '').toString().trim().toLowerCase()
  if (!cleanKey) throw new Error('Shop identifier required')

  // 0. Check if cleanKey is a Card Code (e.g. CARD-1001)
  try {
    const cardCode = extractCardCode(idOrSlug)
    if (cardCode && (cardCode.startsWith('CARD-') || cardCode.startsWith('NFC-') || cardCode.startsWith('TAP-'))) {
      const cards = await getRawCards()
      const card = cards.find(c => c.code.toUpperCase() === cardCode)
      if (card && card.status === 'assigned' && card.shop_id) {
        return await getShopById(card.shop_id)
      }
    }
  } catch {}

  if (supabaseConfigured) {
    try {
      // 1. Try finding by ID
      const { data: byId } = await supabase
        .from('shops')
        .select('*, platforms(*)')
        .eq('id', idOrSlug)
        .maybeSingle()

      if (byId) {
        return stripPassword({ ...byId, slug: byId.slug || slugify(byId.name) || byId.id })
      }

      // 2. Try finding by slug column
      const { data: bySlug } = await supabase
        .from('shops')
        .select('*, platforms(*)')
        .eq('slug', cleanKey)
        .maybeSingle()

      if (bySlug) {
        return stripPassword({ ...bySlug, slug: bySlug.slug || slugify(bySlug.name) || bySlug.id })
      }

      // 3. Try finding all and matching slugified name
      const { data: allShops } = await supabase
        .from('shops')
        .select('*, platforms(*)')

      if (allShops) {
        const matched = allShops.find(s => slugify(s.name) === cleanKey || s.slug === cleanKey)
        if (matched) {
          return stripPassword({ ...matched, slug: matched.slug || slugify(matched.name) || matched.id })
        }
      }
    } catch (e) {
      console.warn('Supabase getShopById fallback', e)
    }
  }

  const shops = getLocalShops()
  const shop = shops.find(s => 
    s.id?.toString().toLowerCase() === cleanKey || 
    s.slug?.toString().toLowerCase() === cleanKey || 
    slugify(s.name) === cleanKey
  )
  if (!shop) throw new Error('Shop not found')
  return stripPassword({ ...shop, slug: shop.slug || slugify(shop.name) || shop.id })
}

export async function createShop(shopData) {
  const { platforms, email, password, ...rawShop } = shopData
  const cleanSlug = rawShop.slug ? slugify(rawShop.slug) : slugify(rawShop.name)
  const { slug: _ignoredSlug, ...shopWithoutSlug } = rawShop
  const cleanEmail = email ? email.trim().toLowerCase() : null
  const cleanPass = password ? password.trim() : ''
  const hashedPassword = cleanPass ? hashPassword(cleanPass) : null
  const newId = cleanSlug

  if (cleanEmail) {
    await checkShopEmailAvailable(cleanEmail)
  }

  const authFields = {
    ...(cleanEmail ? { email: cleanEmail } : {}),
    ...(hashedPassword ? { password: hashedPassword } : {}),
  }

  if (supabaseConfigured) {
    let newShop = null
    let lastError = null

    // Try with slug + auth columns
    const res = await supabase
      .from('shops')
      .insert([{ ...shopWithoutSlug, ...authFields, slug: cleanSlug, active: true }])
      .select()
      .single()

    if (!res.error && res.data) {
      newShop = res.data
    } else {
      lastError = res.error
      const msg = (res.error?.message || '').toLowerCase()

      // If email/password columns are missing in DB, give clear migration error when credentials were provided
      if ((cleanEmail || hashedPassword) && (msg.includes('email') || msg.includes('password'))) {
        throw new Error('Database is missing the email/password columns on shops table. Run the Supabase SQL migration first.')
      }

      // Fallback strictly without slug column if slug column doesn't exist
      if (msg.includes('slug')) {
        const { data, error } = await supabase
          .from('shops')
          .insert([{ ...shopWithoutSlug, ...authFields, active: true }])
          .select()
          .single()
        if (error) {
          console.error('Supabase createShop error:', error)
          throw new Error(error.message || 'Failed to create shop in database')
        }
        newShop = data
      } else {
        console.error('Supabase createShop error:', lastError)
        throw new Error(lastError?.message || 'Failed to create shop in database')
      }
    }

    if (newShop && platforms && platforms.length > 0) {
      await insertPlatformsToSupabase(newShop.id, platforms)
    }
    return stripPassword({ ...newShop, slug: cleanSlug })
  }

  // Local fallback (only when Supabase credentials are not provided)
  const created = {
    id: newId,
    slug: cleanSlug,
    ...shopWithoutSlug,
    ...authFields,
    active: true,
    created_at: new Date().toISOString(),
    platforms: (platforms || []).map((p, i) => ({
      id: 'p-' + Math.random().toString(36).substring(2, 7),
      shop_id: newId,
      type: p.type,
      url: p.url,
      label: p.label?.trim() || null,
      subtitle: p.subtitle?.trim() || null,
      icon: p.icon?.trim() || null,
      sort_order: i,
    }))
  }
  const shops = getLocalShops()
  shops.unshift(created)
  saveLocalShops(shops)
  return stripPassword(created)
}

export async function updateShop(id, shopData) {
  const { platforms, email, password, ...rawShop } = shopData
  const newSlug = shopData.slug ? slugify(shopData.slug) : slugify(shopData.name)
  const { slug: _ignoredSlug, ...shopWithoutSlug } = rawShop
  const cleanEmail = email !== undefined ? (email ? email.trim().toLowerCase() : null) : undefined
  const cleanPass = password ? password.trim() : ''

  if (cleanEmail) {
    await checkShopEmailAvailable(cleanEmail, id)
  }

  const authUpdates = {}
  if (cleanEmail !== undefined) {
    authUpdates.email = cleanEmail
  }
  if (cleanPass) {
    authUpdates.password = hashPassword(cleanPass)
  }

  if (supabaseConfigured) {
    const { error } = await supabase
      .from('shops')
      .update({ ...shopWithoutSlug, ...authUpdates, slug: newSlug })
      .eq('id', id)

    if (error) {
      const msg = (error.message || '').toLowerCase()
      if ((cleanEmail !== undefined || cleanPass) && (msg.includes('email') || msg.includes('password'))) {
        throw new Error('Database is missing the email/password columns on shops table. Run the Supabase SQL migration first.')
      }
      if (msg.includes('slug')) {
        const { error: fallbackErr } = await supabase
          .from('shops')
          .update({ ...shopWithoutSlug, ...authUpdates })
          .eq('id', id)
        if (fallbackErr) {
          console.error('Supabase updateShop error:', fallbackErr)
          throw new Error(fallbackErr.message || 'Failed to update shop in database')
        }
      } else {
        console.error('Supabase updateShop error:', error)
        throw new Error(error.message || 'Failed to update shop in database')
      }
    }

    if (platforms !== undefined) {
      await supabase.from('platforms').delete().eq('shop_id', id)
      if (platforms.length > 0) {
        await insertPlatformsToSupabase(id, platforms)
      }
    }
  }

  // Local fallback and synchronizer (keep shop id immutable so session & card links never break)
  const shops = getLocalShops()
  const idx = shops.findIndex(s => s.id === id || s.slug === id)
  if (idx !== -1) {
    const oldShop = shops[idx]
    shops[idx] = {
      ...oldShop,
      ...shopWithoutSlug,
      ...authUpdates,
      id: oldShop.id,
      slug: newSlug,
      platforms: platforms !== undefined ? platforms.map((p, i) => ({
        id: p.id || 'p-' + Math.random().toString(36).substring(2, 7),
        shop_id: oldShop.id,
        type: p.type,
        url: p.url,
        label: p.label?.trim() || null,
        subtitle: p.subtitle?.trim() || null,
        icon: p.icon?.trim() || null,
        sort_order: i,
      })) : oldShop.platforms
    }
    saveLocalShops(shops)
  }
}

export async function updateShopPassword(shopId, newPassword) {
  const cleanPass = (newPassword || '').trim()
  if (!cleanPass || cleanPass.length < 6) {
    throw new Error('Password must be at least 6 characters')
  }
  const hashedPassword = hashPassword(cleanPass)

  if (supabaseConfigured) {
    const { error } = await supabase
      .from('shops')
      .update({ password: hashedPassword })
      .eq('id', shopId)
    if (error) {
      throw new Error(error.message || 'Failed to update password')
    }
  }

  const shops = getLocalShops()
  const idx = shops.findIndex(s => s.id === shopId || s.slug === shopId)
  if (idx !== -1) {
    shops[idx] = { ...shops[idx], password: hashedPassword }
    saveLocalShops(shops)
  }
  return true
}

export async function deleteShop(id) {
  if (supabaseConfigured) {
    const { error } = await supabase.from('shops').delete().eq('id', id)
    if (error) {
      console.error('Supabase deleteShop error:', error)
      throw new Error(error.message || 'Failed to delete shop from database')
    }
    return
  }
  const shops = getLocalShops().filter(s => s.id !== id)
  saveLocalShops(shops)
}

export async function toggleShopActive(id, active) {
  if (supabaseConfigured) {
    const { error } = await supabase.from('shops').update({ active }).eq('id', id)
    if (error) {
      console.error('Supabase toggleShopActive error:', error)
      throw new Error(error.message || 'Failed to update shop status in database')
    }
    return
  }
  const shops = getLocalShops()
  const shop = shops.find(s => s.id === id)
  if (shop) {
    shop.active = active
    saveLocalShops(shops)
  }
}

// ===================== ANALYTICS =====================
export async function trackTap(shopId) {
  if (supabaseConfigured) {
    try {
      await supabase.from('analytics').insert([{ shop_id: shopId, event_type: 'tap' }])
      return
    } catch {
      // fallback
    }
  }
  const list = getLocalAnalytics()
  list.push({ shop_id: shopId, event_type: 'tap', created_at: new Date().toISOString() })
  saveLocalAnalytics(list)
}

export async function trackClick(shopId, platform) {
  if (supabaseConfigured) {
    try {
      await supabase.from('analytics').insert([{ shop_id: shopId, event_type: 'click', platform }])
      return
    } catch {
      // fallback
    }
  }
  const list = getLocalAnalytics()
  list.push({ shop_id: shopId, event_type: 'click', platform, created_at: new Date().toISOString() })
  saveLocalAnalytics(list)
}

export async function getShopAnalytics(shopId) {
  let records = []
  if (supabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('analytics')
        .select('event_type, platform, created_at')
        .eq('shop_id', shopId)
        .order('created_at', { ascending: false })
      if (!error && data) records = data
    } catch (e) {
      console.warn('Supabase analytics fetch failed, using local', e)
    }
  }

  if (records.length === 0) {
    records = getLocalAnalytics().filter(r => r.shop_id === shopId)
  }

  const taps = records.filter(r => r.event_type === 'tap').length
  const clicks = {}
  records.filter(r => r.event_type === 'click').forEach(r => {
    clicks[r.platform] = (clicks[r.platform] || 0) + 1
  })

  const dates = {}
  records.filter(r => r.event_type === 'tap').forEach(r => {
    const d = (r.created_at || '').slice(0, 10)
    if (d) dates[d] = (dates[d] || 0) + 1
  })

  return { taps, clicks, dates }
}

export async function getAllAnalytics() {
  if (supabaseConfigured) {
    try {
      const { data, error } = await supabase.from('analytics').select('*')
      if (!error && data) return data
    } catch {
      // fallback
    }
  }
  return getLocalAnalytics()
}

// ===================== ADMIN AUTH =====================
const MASTER_EMAIL = 'muhammedshafik9544@gmail.com'
const MASTER_PASS = 'Shafi9037135820'

export async function signInPortal(email, password) {
  const cleanEmail = (email || '').trim().toLowerCase()
  const cleanPass = (password || '').trim()

  if (!cleanEmail || !cleanPass) {
    throw new Error('Email and password are required')
  }

  // 1. Check Master Admin credentials first
  if (cleanEmail === MASTER_EMAIL && cleanPass === MASTER_PASS) {
    const adminSession = {
      role: 'admin',
      shopId: null,
      shopName: null,
      user: { email: cleanEmail, id: 'admin', role: 'admin' }
    }
    localStorage.setItem('nfc_auth_session', JSON.stringify(adminSession))
    localStorage.setItem('nfc_admin_session', cleanEmail)
    return adminSession
  }

  // 2. Check Shop Owner credentials in Supabase shops table
  if (supabaseConfigured) {
    try {
      const { data: shopMatches, error } = await supabase
        .from('shops')
        .select('id, name, email, password')
        .ilike('email', cleanEmail)

      if (error) {
        console.error('Supabase shop login lookup error:', error)
        const msg = (error.message || '').toLowerCase()
        if (msg.includes('email') || msg.includes('password')) {
          throw new Error('Database is missing email/password columns on shops table. Ask Admin to run the Supabase SQL migration.')
        }
      } else if (shopMatches && shopMatches.length > 0) {
        const matchedShop = shopMatches.find(s => verifyPassword(cleanPass, s.password))
        if (matchedShop) {
          const shopSession = {
            role: 'shop',
            shopId: matchedShop.id,
            shopName: matchedShop.name,
            user: {
              email: cleanEmail,
              id: matchedShop.id,
              role: 'shop',
              shopId: matchedShop.id,
              shopName: matchedShop.name
            }
          }
          localStorage.setItem('nfc_auth_session', JSON.stringify(shopSession))
          localStorage.removeItem('nfc_admin_session')
          return shopSession
        }
        // Email matched a shop in Supabase, but password did not match
        const hasAnyPassword = shopMatches.some(s => Boolean(s.password))
        if (!hasAnyPassword) {
          throw new Error('No password is set for this shop yet. Ask Admin to set one.')
        }
        throw new Error('Invalid email or password')
      }
    } catch (err) {
      if (
        err?.message?.includes('Database is missing') ||
        err?.message?.includes('No password is set') ||
        err?.message === 'Invalid email or password'
      ) {
        throw err
      }
      console.warn('Supabase shop login fallback:', err)
    }
  }

  // 3. Check Shop Owner credentials in LocalStorage fallback
  const localShops = getLocalShops()
  const localShop = localShops.find(
    s => s.email?.trim().toLowerCase() === cleanEmail && verifyPassword(cleanPass, s.password)
  )
  if (localShop) {
    const shopSession = {
      role: 'shop',
      shopId: localShop.id,
      shopName: localShop.name,
      user: {
        email: cleanEmail,
        id: localShop.id,
        role: 'shop',
        shopId: localShop.id,
        shopName: localShop.name
      }
    }
    localStorage.setItem('nfc_auth_session', JSON.stringify(shopSession))
    localStorage.removeItem('nfc_admin_session')
    return shopSession
  }

  // 4. Check Supabase Auth for admin users
  if (supabaseConfigured) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPass
      })
      if (!error && data?.session) {
        const adminSession = {
          ...data.session,
          role: 'admin',
          shopId: null,
          shopName: null,
          user: { ...data.session.user, role: 'admin' }
        }
        localStorage.setItem('nfc_auth_session', JSON.stringify(adminSession))
        localStorage.setItem('nfc_admin_session', cleanEmail)
        return adminSession
      }
    } catch {
      // Invalid credentials
    }
  }

  throw new Error('Invalid email or password')
}

export async function adminSignIn(email, password) {
  return signInPortal(email, password)
}

export async function adminSignOut() {
  localStorage.removeItem('nfc_auth_session')
  localStorage.removeItem('nfc_admin_session')
  localStorage.removeItem('nfc_demo_session')
  if (supabaseConfigured) {
    try {
      await supabase.auth.signOut()
    } catch {}
  }
}

export async function getSession() {
  const savedAuth = localStorage.getItem('nfc_auth_session')
  if (savedAuth) {
    try {
      return JSON.parse(savedAuth)
    } catch {}
  }
  const savedAdmin = localStorage.getItem('nfc_admin_session')
  if (savedAdmin) {
    return { role: 'admin', shopId: null, user: { email: savedAdmin, id: 'admin', role: 'admin' } }
  }
  if (supabaseConfigured) {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      return session ? { ...session, role: 'admin', shopId: null } : null
    } catch {
      return null
    }
  }
  return null
}

export async function sendForgotPasswordEmail(email) {
  const cleanEmail = (email || '').trim().toLowerCase()
  if (!cleanEmail) throw new Error('Please enter your email address')

  try {
    const res = await fetch('/api/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail })
    })
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.error || 'Failed to send reset email')
    }

    if (supabaseConfigured) {
      try {
        await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/admin/login`
        })
      } catch {}
    }

    return data
  } catch (err) {
    if (supabaseConfigured) {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/admin/login`
      })
      if (!error) {
        return { success: true, message: 'Password reset link sent to your email' }
      }
    }
    throw err
  }
}

export async function verifyResetCodeAndSetPassword(email, code, newPassword) {
  const cleanEmail = (email || '').trim().toLowerCase()
  if (!cleanEmail || !code || !newPassword) {
    throw new Error('Email, verification code, and new password are required')
  }

  const res = await fetch('/api/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: cleanEmail, code: code.trim(), newPassword })
  })
  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.error || 'Failed to reset password')
  }

  if (supabaseConfigured) {
    try {
      await supabase.auth.updateUser({ password: newPassword })
    } catch {}
  }

  return data
}

// ===================== NFC & QR CARDS =====================
const INITIAL_DEMO_CARDS = [
  { id: 'card-1001', code: 'CARD-1001', batch_name: 'Batch 1 (Starter)', status: 'unassigned', shop_id: null, created_at: new Date(Date.now() - 86400000 * 2).toISOString(), assigned_at: null },
  { id: 'card-1002', code: 'CARD-1002', batch_name: 'Batch 1 (Starter)', status: 'unassigned', shop_id: null, created_at: new Date(Date.now() - 86400000 * 2).toISOString(), assigned_at: null },
  { id: 'card-1003', code: 'CARD-1003', batch_name: 'Batch 1 (Starter)', status: 'unassigned', shop_id: null, created_at: new Date(Date.now() - 86400000 * 2).toISOString(), assigned_at: null },
  { id: 'card-1004', code: 'CARD-1004', batch_name: 'Batch 1 (Starter)', status: 'unassigned', shop_id: null, created_at: new Date(Date.now() - 86400000 * 2).toISOString(), assigned_at: null },
  { id: 'card-1005', code: 'CARD-1005', batch_name: 'Batch 1 (Starter)', status: 'unassigned', shop_id: null, created_at: new Date(Date.now() - 86400000 * 2).toISOString(), assigned_at: null },
  { id: 'card-1006', code: 'CARD-1006', batch_name: 'Batch 1 (Starter)', status: 'unassigned', shop_id: null, created_at: new Date(Date.now() - 86400000 * 2).toISOString(), assigned_at: null },
  { id: 'card-1007', code: 'CARD-1007', batch_name: 'Batch 1 (Starter)', status: 'unassigned', shop_id: null, created_at: new Date(Date.now() - 86400000 * 2).toISOString(), assigned_at: null },
  { id: 'card-1008', code: 'CARD-1008', batch_name: 'Batch 1 (Starter)', status: 'unassigned', shop_id: null, created_at: new Date(Date.now() - 86400000 * 2).toISOString(), assigned_at: null },
]

export function extractCardCode(input) {
  if (!input) return ''
  let text = input.toString().trim()
  // If input is a URL like http://.../c/CARD-1001 or /c/CARD-1001
  const urlMatch = text.match(/\/c\/([a-zA-Z0-9_-]+)/i)
  if (urlMatch && urlMatch[1]) {
    return urlMatch[1].toUpperCase()
  }
  // If it's a URL like http://.../r/bella-supreme-cafe
  const rMatch = text.match(/\/r\/([a-zA-Z0-9_-]+)/i)
  if (rMatch && rMatch[1]) {
    return rMatch[1].toUpperCase()
  }
  return text.replace(/[^\w-]/g, '').toUpperCase()
}

export function getCardUrl(code) {
  const cleanCode = extractCardCode(code)
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return `${origin}/c/${cleanCode}`
}

export function getLocalCards() {
  const data = localStorage.getItem('nfc_local_cards')
  if (!data) {
    localStorage.setItem('nfc_local_cards', JSON.stringify(INITIAL_DEMO_CARDS))
    return INITIAL_DEMO_CARDS
  }
  try {
    return JSON.parse(data)
  } catch {
    return INITIAL_DEMO_CARDS
  }
}

export function saveLocalCards(cards) {
  localStorage.setItem('nfc_local_cards', JSON.stringify(cards))
}

export async function isCardsTableAvailable() {
  if (!supabaseConfigured) return false
  try {
    const { error } = await supabase.from('cards').select('id').limit(1)
    return !error
  } catch {
    return false
  }
}

export async function getRawCards() {
  let cards = []
  let tableAvailable = false

  if (supabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('cards')
        .select('*')
        .order('created_at', { ascending: false })
      if (!error && data !== null) {
        tableAvailable = true
        cards = data
      }
    } catch {}
  }

  if (tableAvailable) {
    // If Supabase table is empty, auto-seed local cards into Supabase so all devices have them
    const local = getLocalCards()
    const localAssigned = local.filter(c => c.status === 'assigned')

    if (cards.length === 0 && local.length > 0) {
      try {
        await supabase.from('cards').insert(local)
        cards = local
      } catch (err) {
        console.warn('Auto-seed cards to Supabase failed:', err)
      }
    } else if (localAssigned.length > 0) {
      // If this device (e.g. phone) has assigned cards locally that are not yet in Supabase, sync them!
      let needsRefetch = false
      for (const lc of localAssigned) {
        const inDb = cards.find(c => c.code.toUpperCase() === lc.code.toUpperCase())
        if (!inDb || inDb.status !== 'assigned') {
          try {
            await supabase.from('cards').upsert({
              id: lc.id || 'card-' + lc.code.toLowerCase(),
              code: lc.code.toUpperCase(),
              batch_name: lc.batch_name || 'Batch 1 (Starter)',
              status: 'assigned',
              shop_id: lc.shop_id,
              created_at: lc.created_at || new Date().toISOString(),
              assigned_at: lc.assigned_at || new Date().toISOString()
            })
            needsRefetch = true
          } catch {}
        }
      }
      if (needsRefetch) {
        try {
          const { data } = await supabase.from('cards').select('*').order('created_at', { ascending: false })
          if (data && data.length > 0) cards = data
        } catch {}
      }
    }
  } else {
    // Fallback when Supabase table does not exist
    cards = getLocalCards()
  }

  return cards
}

export async function getCards() {
  const cards = await getRawCards()

  // Enrich with shop information (using getRawShops to prevent recursion)
  try {
    const shops = await getRawShops()
    const shopMap = new Map(shops.map(s => [s.id, s]))
    return cards.map(c => {
      const matchedShop = c.shop_id ? (shopMap.get(c.shop_id) || shops.find(s => s.slug === c.shop_id || slugify(s.name) === c.shop_id)) : null
      return {
        ...c,
        shop: matchedShop || null,
        shop_name: matchedShop ? matchedShop.name : (c.shop_name || null)
      }
    })
  } catch {
    return cards
  }
}

export async function getCardByCode(rawCode) {
  const code = extractCardCode(rawCode)
  if (!code) throw new Error('Invalid card code')

  let card = null
  if (supabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('cards')
        .select('*')
        .ilike('code', code)
        .maybeSingle()
      if (!error && data) {
        card = data
      }
    } catch {}
  }

  if (!card) {
    const local = getLocalCards()
    card = local.find(c => c.code.toUpperCase() === code) || null
  }

  if (!card) return null

  // If assigned, enrich with shop
  if (card.shop_id) {
    try {
      const shop = await getShopById(card.shop_id)
      card.shop = shop
      card.shop_name = shop.name
    } catch {}
  }

  return card
}

export async function createBulkCards({ quantity = 10, prefix = 'CARD-', startNumber, batchName }) {
  const existing = await getCards()
  const cleanPrefix = (prefix || 'CARD-').toUpperCase().trim()
  
  // Calculate starting number if not provided
  let start = parseInt(startNumber, 10)
  if (isNaN(start) || start <= 0) {
    const numbers = existing
      .map(c => {
        const m = c.code.match(new RegExp(`^${cleanPrefix.replace('-', '\\-')}(\\d+)`, 'i'))
        return m ? parseInt(m[1], 10) : 0
      })
      .filter(n => !isNaN(n) && n > 0)
    start = numbers.length ? Math.max(...numbers) + 1 : 1001
  }

  const cleanBatchName = batchName?.trim() || `Batch ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
  const newCards = []
  const now = new Date().toISOString()

  for (let i = 0; i < quantity; i++) {
    const num = start + i
    const code = `${cleanPrefix}${num}`
    newCards.push({
      id: 'card-' + code.toLowerCase(),
      code,
      batch_name: cleanBatchName,
      status: 'unassigned',
      shop_id: null,
      created_at: now,
      assigned_at: null
    })
  }

  // Attempt Supabase insert if table exists
  if (supabaseConfigured) {
    try {
      const { error } = await supabase.from('cards').insert(newCards)
      if (!error) {
        const local = getLocalCards()
        saveLocalCards([...newCards, ...local])
        return newCards
      }
    } catch {}
  }

  // Local fallback
  const local = getLocalCards()
  const updated = [...newCards, ...local]
  saveLocalCards(updated)
  return newCards
}

export async function assignCardToShop(rawCode, shopId) {
  const code = extractCardCode(rawCode)
  if (!code) throw new Error('Card code required')
  if (!shopId) throw new Error('Shop selection required')

  const now = new Date().toISOString()

  if (supabaseConfigured) {
    try {
      // Try upsert to ensure card is created in Supabase even if it was pre-existing only in local storage
      await supabase
        .from('cards')
        .upsert({
          id: 'card-' + code.toLowerCase(),
          code: code.toUpperCase(),
          batch_name: 'Batch 1 (Starter)',
          status: 'assigned',
          shop_id: shopId,
          assigned_at: now
        })
    } catch (err) {
      console.warn('Supabase assignCardToShop failed:', err)
    }
  }

  // Update local
  const local = getLocalCards()
  const idx = local.findIndex(c => c.code.toUpperCase() === code)
  if (idx !== -1) {
    local[idx] = {
      ...local[idx],
      status: 'assigned',
      shop_id: shopId,
      assigned_at: now
    }
  } else {
    // If card was entered on the fly
    local.unshift({
      id: 'card-' + code.toLowerCase(),
      code,
      batch_name: 'Custom Assigned',
      status: 'assigned',
      shop_id: shopId,
      created_at: now,
      assigned_at: now
    })
  }
  saveLocalCards(local)
  return true
}

export async function unassignCard(rawCode) {
  const code = extractCardCode(rawCode)
  if (!code) throw new Error('Card code required')

  if (supabaseConfigured) {
    try {
      await supabase
        .from('cards')
        .update({ status: 'unassigned', shop_id: null, assigned_at: null })
        .ilike('code', code)
    } catch {}
  }

  const local = getLocalCards()
  const idx = local.findIndex(c => c.code.toUpperCase() === code)
  if (idx !== -1) {
    local[idx] = {
      ...local[idx],
      status: 'unassigned',
      shop_id: null,
      assigned_at: null
    }
    saveLocalCards(local)
  }
  return true
}

export async function deleteCard(rawCode) {
  const code = extractCardCode(rawCode)
  if (!code) throw new Error('Card code required')

  if (supabaseConfigured) {
    try {
      await supabase.from('cards').delete().ilike('code', code)
    } catch {}
  }

  const local = getLocalCards().filter(c => c.code.toUpperCase() !== code)
  saveLocalCards(local)
  return true
}
