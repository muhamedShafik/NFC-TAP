export const PLATFORMS = {
  google: {
    key: 'google',
    name: 'Google Review',
    sub: 'Rate us on Google',
    color: '#4285F4',
    gradient: 'linear-gradient(135deg, #4285F4 0%, #34A853 100%)',
    placeholder: 'https://search.google.com/local/writereview?placeid=...',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
      </svg>
    ),
  },
  instagram: {
    key: 'instagram',
    name: 'Instagram',
    sub: 'Follow & tag us',
    color: '#d6249f',
    gradient: 'linear-gradient(135deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
    placeholder: 'https://instagram.com/yourshop',
    icon: (
      <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="ig-grad" cx="30%" cy="107%" r="150%">
            <stop offset="0%" stopColor="#fdf497"/>
            <stop offset="5%" stopColor="#fdf497"/>
            <stop offset="45%" stopColor="#fd5949"/>
            <stop offset="60%" stopColor="#d6249f"/>
            <stop offset="90%" stopColor="#285AEB"/>
          </radialGradient>
        </defs>
        <rect x="2" y="2" width="20" height="20" rx="5" fill="url(#ig-grad)"/>
        <circle cx="12" cy="12" r="4" stroke="white" strokeWidth="1.5" fill="none"/>
        <circle cx="17.5" cy="6.5" r="1" fill="white"/>
      </svg>
    ),
  },
  facebook: {
    key: 'facebook',
    name: 'Facebook',
    sub: 'Leave a Facebook review',
    color: '#1877F2',
    gradient: 'linear-gradient(135deg, #1877F2 0%, #0a5fc8 100%)',
    placeholder: 'https://facebook.com/yourpage/reviews',
    icon: (
      <svg viewBox="0 0 24 24" fill="#1877F2" xmlns="http://www.w3.org/2000/svg">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
      </svg>
    ),
  },
  whatsapp: {
    key: 'whatsapp',
    name: 'WhatsApp',
    sub: 'Chat with us',
    color: '#25D366',
    gradient: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
    placeholder: 'https://wa.me/911234567890',
    icon: (
      <svg viewBox="0 0 24 24" fill="#25D366" xmlns="http://www.w3.org/2000/svg">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
    ),
  },
  tripadvisor: {
    key: 'tripadvisor',
    name: 'TripAdvisor',
    sub: 'Review on TripAdvisor',
    color: '#00aa6c',
    gradient: 'linear-gradient(135deg, #00aa6c 0%, #007a4d 100%)',
    placeholder: 'https://tripadvisor.com/Restaurant_Review-...',
    icon: (
      <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="11" fill="#00aa6c"/>
        <text x="12" y="16" fontFamily="Arial" fontSize="11" fontWeight="bold" textAnchor="middle" fill="white">TA</text>
      </svg>
    ),
  },
  zomato: {
    key: 'zomato',
    name: 'Zomato',
    sub: 'Rate us on Zomato',
    color: '#E23744',
    gradient: 'linear-gradient(135deg, #E23744 0%, #c0202d 100%)',
    placeholder: 'https://zomato.com/your-restaurant',
    icon: (
      <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="12" fill="#E23744"/>
        <text x="12" y="16.5" fontFamily="Arial" fontSize="11" fontWeight="bold" textAnchor="middle" fill="white">Z</text>
      </svg>
    ),
  },
  custom: {
    key: 'custom',
    name: 'Custom Link',
    sub: 'Tap to open',
    color: '#6c63ff',
    gradient: 'linear-gradient(135deg, #6c63ff 0%, #4c46cc 100%)',
    placeholder: 'https://yourwebsite.com',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/>
        <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/>
      </svg>
    ),
  },
}

export const CUSTOM_ICONS = {
  menu: {
    key: 'menu',
    label: 'Menu Card',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 002-2V2"/>
        <path d="M7 2v20"/>
        <path d="M21 15V2v0a5 5 0 00-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>
      </svg>
    ),
  },
  cafe: {
    key: 'cafe',
    label: 'Cafe / Drinks',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#fb923c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <path d="M17 8h1a4 4 0 110 8h-1"/>
        <path d="M3 8h14v9a4 4 0 01-4 4H7a4 4 0 01-4-4Z"/>
        <line x1="6" y1="2" x2="6" y2="4"/>
        <line x1="10" y1="2" x2="10" y2="4"/>
        <line x1="14" y1="2" x2="14" y2="4"/>
      </svg>
    ),
  },
  shop: {
    key: 'shop',
    label: 'Order / Store',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 2 3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4Z"/>
        <path d="M3 6h18"/>
        <path d="M16 10a4 4 0 01-8 0"/>
      </svg>
    ),
  },
  globe: {
    key: 'globe',
    label: 'Website',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 2a14.5 14.5 0 000 20 14.5 14.5 0 000-20"/>
        <path d="M2 12h20"/>
      </svg>
    ),
  },
  calendar: {
    key: 'calendar',
    label: 'Booking',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="4" width="18" height="18" rx="2"/>
        <path d="M16 2v4M8 2v4M3 10h18"/>
      </svg>
    ),
  },
  map: {
    key: 'map',
    label: 'Location',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0Z"/>
        <circle cx="12" cy="10" r="3"/>
      </svg>
    ),
  },
  phone: {
    key: 'phone',
    label: 'Call Us',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92Z"/>
      </svg>
    ),
  },
  wifi: {
    key: 'wifi',
    label: 'Wi-Fi',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 12.55a11 11 0 0114.08 0"/>
        <path d="M1.42 9a16 16 0 0121.16 0"/>
        <path d="M8.53 16.11a6 6 0 016.95 0"/>
        <line x1="12" y1="20" x2="12.01" y2="20"/>
      </svg>
    ),
  },
  tag: {
    key: 'tag',
    label: 'Offers',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/>
        <path d="M7 7h.01"/>
      </svg>
    ),
  },
  video: {
    key: 'video',
    label: 'Video',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10"/>
        <polygon points="10 8 16 12 10 16 10 8" fill="#f43f5e"/>
      </svg>
    ),
  },
  file: {
    key: 'file',
    label: 'Catalog / PDF',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8Z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="8" y1="13" x2="16" y2="13"/>
        <line x1="8" y1="17" x2="16" y2="17"/>
      </svg>
    ),
  },
  link: {
    key: 'link',
    label: 'Link',
    icon: PLATFORMS.custom.icon,
  },
}

export const CUSTOM_ICON_KEYS = Object.keys(CUSTOM_ICONS)
export const PRESET_PLATFORM_KEYS = ['google', 'instagram', 'facebook', 'whatsapp', 'tripadvisor', 'zomato']
export const PLATFORM_KEYS = Object.keys(PLATFORMS)
export const SWATCHES = ['#6c63ff','#e91e8c','#00b4d8','#f59e0b','#22c55e','#ef4444','#ff6b35','#7c3aed','#06b6d4','#ec4899']

export function isImageIconUrl(iconValue) {
  return typeof iconValue === 'string' && /^(https?:\/\/|data:image\/)/i.test(iconValue.trim())
}

export function renderPlatformIcon(platformItem) {
  if (!platformItem) return PLATFORMS.custom.icon
  const iconVal = platformItem.icon?.trim()
  if (isImageIconUrl(iconVal)) {
    return (
      <img
        src={iconVal}
        alt={platformItem.label || 'Link icon'}
        style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 6 }}
      />
    )
  }
  if (iconVal && CUSTOM_ICONS[iconVal]) {
    return CUSTOM_ICONS[iconVal].icon
  }
  return (PLATFORMS[platformItem.type] || PLATFORMS.custom).icon
}

export function getPlatformMeta(platformItem) {
  if (!platformItem) return PLATFORMS.custom
  const base = PLATFORMS[platformItem.type] || PLATFORMS.custom
  const name = platformItem.label?.trim() || base.name
  const sub = platformItem.subtitle?.trim() || (platformItem.type === 'custom' ? 'Tap to open' : base.sub)
  return {
    ...base,
    name,
    sub,
    icon: renderPlatformIcon(platformItem),
  }
}
