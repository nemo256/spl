// Remplacez public/logo.svg par le logo officiel Sonatrach (même nom de fichier)
export default function Logo({ className = '' }) {
  return <img src="/logo.svg" alt="Sonatrach" className={`object-contain ${className}`} />
}
