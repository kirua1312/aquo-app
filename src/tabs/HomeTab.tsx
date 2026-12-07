import { PageHeader } from '../components/ui/SectionTitle'
import { BRAND } from '../config/brand'
import type { Tab } from '../lib/useHashRoute'

export function HomeTab(_props: { onNavigate: (t: Tab) => void }) {
  return <PageHeader title={BRAND.robot} subtitle="Bienvenue" />
}
