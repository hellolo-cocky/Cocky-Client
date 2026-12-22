import { AI_CRITERION_MAX } from '../../lib/feedback'

export default function CriterionCard({ title, score, description }: { title: string; score: number | null; description?: string }) {
  const ratio = score === null ? 0 : Math.min(100, (score / AI_CRITERION_MAX) * 100)

  return (
    <article className="rounded-card bg-surface px-[28px] pt-[22px] pb-[18px] shadow-card">
      <div className="flex items-start">
        <h3 className="text-[17px] leading-[21px] font-bold text-ink">{title}</h3>
        <strong className="ml-auto text-[22px] font-extrabold text-brand">
          {score === null ? '—' : score.toFixed(2)}
          <span className="ml-[6px] text-[13px] font-bold text-subtle">/ {AI_CRITERION_MAX}</span>
        </strong>
      </div>
      {description && <p className="mt-[11px] text-[14px] leading-[1.6] whitespace-pre-line text-muted">{description}</p>}
      <div className="mt-[17px] h-[6px] w-full overflow-hidden rounded-full bg-pill">
        <div className="h-full rounded-full bg-brand" style={{ width: `${ratio}%` }} />
      </div>
    </article>
  )
}
