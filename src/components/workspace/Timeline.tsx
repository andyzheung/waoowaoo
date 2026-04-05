import { AppIcon } from '@/components/ui/icons/AppIcon'
import styles from './Timeline.module.css'

export interface TimelineCard {
  id: string
  index: number
  thumbnail?: string
  status: 'done' | 'generating' | 'pending'
}

export interface TimelineProps {
  cards: TimelineCard[]
  activeCardId?: string
  onSelectCard?: (id: string) => void
}

export function Timeline({
  cards,
  activeCardId,
  onSelectCard,
}: TimelineProps) {
  const doneCount = cards.filter((c) => c.status === 'done').length

  return (
    <div className={styles.timeline}>
      <div className={styles.header}>
        <span className={styles.label}>分镜时间轴</span>
        <span className={styles.count}>
          共 {cards.length} 个镜头 · {doneCount} 个已完成
        </span>
      </div>
      <div className={styles.scroll}>
        {cards.map((card) => (
          <TimelineCardItem
            key={card.id}
            card={card}
            isActive={card.id === activeCardId}
            onClick={() => onSelectCard?.(card.id)}
          />
        ))}
      </div>
    </div>
  )
}

interface TimelineCardItemProps {
  card: TimelineCard
  isActive: boolean
  onClick: () => void
}

function TimelineCardItem({ card, isActive, onClick }: TimelineCardItemProps) {
  const isGenerating = card.status === 'generating'

  return (
    <div
      className={`${styles.card} ${isActive ? styles.cardActive : ''} ${
        isGenerating ? styles.cardGenerating : ''
      }`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
    >
      {card.thumbnail ? (
        <img
          src={card.thumbnail}
          alt={`分镜 ${card.index + 1}`}
          className={styles.cardThumbnail}
        />
      ) : (
        <div className={styles.cardPlaceholder}>
          <AppIcon name="image" size={20} />
        </div>
      )}

      <span className={styles.cardNum}>{card.index + 1}</span>

      <span
        className={`${styles.status} ${
          styles[`status${card.status.charAt(0).toUpperCase()}${card.status.slice(1)}`]
        }`}
      />

      {isGenerating && <div className={styles.spinner} />}
    </div>
  )
}
