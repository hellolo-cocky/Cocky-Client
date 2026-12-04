import clsx from 'clsx'
import { useState, type FormEvent } from 'react'
import type { RetrospectMood, RetrospectRequest } from '../../api/types'

const moods: { value: RetrospectMood; label: string }[] = [
  { value: 'GOOD', label: '😄 뿌듯해요' },
  { value: 'SOSO', label: '🙂 무난해요' },
  { value: 'HARD', label: '😵 힘들었어요' },
]

type RetrospectFormProps = {
  busy?: boolean
  error?: string
  onCancel: () => void
  onSubmit: (request: RetrospectRequest) => void
}

export default function RetrospectForm({ busy, error, onCancel, onSubmit }: RetrospectFormProps) {
  const [mood, setMood] = useState<RetrospectMood>('GOOD')
  const [wentWell, setWentWell] = useState('')
  const [nextPlan, setNextPlan] = useState('')

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!wentWell.trim() || !nextPlan.trim()) return
    onSubmit({ mood, wentWell: wentWell.trim(), nextPlan: nextPlan.trim() })
  }

  return (
    <form className="mt-[18px]" onSubmit={submit}>
      <div className="flex gap-[8px]" role="group" aria-label="이번 주 기분">
        {moods.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={item.value === mood}
            onClick={() => setMood(item.value)}
            className={clsx('rounded-chip px-[12px] py-[6px] text-[13px] font-bold', item.value === mood ? 'bg-brand-soft text-brand' : 'bg-pill text-muted')}
          >
            {item.label}
          </button>
        ))}
      </div>

      <label className="mt-[18px] block text-[14px] font-bold text-ink" htmlFor="retrospect-went-well">
        잘한 점
      </label>
      <textarea
        id="retrospect-went-well"
        className="mt-[10px] h-[80px] w-full resize-none rounded-control bg-pill px-[16px] py-[12px] text-[14px] text-ink outline-none placeholder:text-subtle"
        placeholder="이번 주에 잘한 점을 적어 보세요"
        value={wentWell}
        onChange={(event) => setWentWell(event.target.value)}
      />

      <label className="mt-[16px] block text-[14px] font-bold text-ink" htmlFor="retrospect-next-plan">
        다음 주 계획
      </label>
      <textarea
        id="retrospect-next-plan"
        className="mt-[10px] h-[80px] w-full resize-none rounded-control bg-pill px-[16px] py-[12px] text-[14px] text-ink outline-none placeholder:text-subtle"
        placeholder="다음 주에 해볼 것을 적어 보세요"
        value={nextPlan}
        onChange={(event) => setNextPlan(event.target.value)}
      />

      {error && (
        <p className="mt-[12px] text-[13px] text-danger" role="alert">
          {error}
        </p>
      )}

      <div className="mt-[18px] flex gap-[10px]">
        <button type="button" onClick={onCancel} className="h-[44px] rounded-control border border-line bg-surface px-[20px] text-[14px] font-bold text-ink">
          취소
        </button>
        <button
          type="submit"
          disabled={busy || !wentWell.trim() || !nextPlan.trim()}
          className="h-[44px] rounded-control bg-brand px-[20px] text-[14px] font-bold text-white disabled:opacity-50"
        >
          {busy ? '저장 중' : '회고 저장'}
        </button>
      </div>
    </form>
  )
}
