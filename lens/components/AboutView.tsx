import { filled } from '../../shared/content'
import { EmptyState } from './EmptyState'

interface AboutViewProps {
  paragraphs: string[]
}

export function AboutView({ paragraphs }: AboutViewProps) {
  const items = paragraphs.filter(filled)

  if (items.length === 0) {
    return <EmptyState label="About" message="No introduction has been added yet." />
  }

  return (
    <div className="lns-about">
      {items.map((paragraph, index) => (
        <p key={index} className={index === 0 ? 'lns-about-lead' : 'lns-about-text'}>
          {paragraph}
        </p>
      ))}
    </div>
  )
}
