import { useTheme } from '../store/AppContext'
import { brandLogo, brandOfficial, brandMark } from '../lib/brand'

export function Logo({ className = '', alt = 'SONATRACH — Département Sport & Loisirs', ...p }) {
  const { theme } = useTheme()
  return <img src={brandLogo[theme] || brandLogo.dark} alt={alt} draggable={false} className={className} {...p} />
}

export function BrandLogo({ className = '', alt = 'SONATRACH — Département Sport & Loisirs', ...p }) {
  return <img src={brandOfficial} alt={alt} draggable={false} className={`brand-logo ${className}`} {...p} />
}

export function LogoMark({ className = '', ...p }) {
  return <img src={brandMark} alt="" aria-hidden draggable={false} className={className} {...p} />
}

export default Logo
