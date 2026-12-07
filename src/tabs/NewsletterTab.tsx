import { PageHeader } from '../components/ui/SectionTitle'

export function NewsletterTab(_props: { articleId: string | null; onOpen: (id: string | null) => void }) {
  return <PageHeader title="Newsletter" />
}
