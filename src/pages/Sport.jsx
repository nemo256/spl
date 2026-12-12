import { Trophy } from 'lucide-react'
import { EmptyState, PageHeader } from '../components/ui'

export default function Sport() {
  return (
    <div className="page">
      <PageHeader title="Championnats" icon={Trophy} />
      <div className="card">
        <EmptyState
          icon={Trophy}
          title="Bientôt disponible"
          text="La page des championnats sportifs sera disponible dans une prochaine version."
        />
      </div>
    </div>
  )
}
