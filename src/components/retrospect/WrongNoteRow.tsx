import { Link } from 'react-router-dom'
import LevelPill from '../ui/LevelPill'
import Pill from '../ui/Pill'
import { verdictLabel } from '../../lib/verdict'
import type { ProblemLevel } from '../../lib/problem'
import type { Verdict } from '../../api/types'

export type WrongNote = {
  submissionId: number
  problemId: number
  problemTitle: string
  level: ProblemLevel
  verdict: Verdict
  solved: boolean
}

export default function WrongNoteRow({ note }: { note: WrongNote }) {
  return (
    <article className="flex items-center rounded-card bg-surface px-[26px] py-[22px] shadow-card">
      <div className="flex w-[110px] shrink-0 flex-col items-start gap-[8px]">
        <LevelPill level={note.level} />
        <Pill tone="danger">{verdictLabel(note.verdict)}</Pill>
      </div>

      <div className="ml-[14px] min-w-0 flex-1">
        <h3 className="text-[17px] font-bold text-ink">
          {note.problemId}번 {note.problemTitle}
        </h3>
        <p className="mt-[8px] truncate text-[14px] text-muted">{note.solved ? '다시 풀어서 맞혔어요.' : '아직 다시 풀지 않았어요.'}</p>
      </div>

      {note.solved ? (
        <span className="shrink-0 rounded-chip bg-success-soft px-[14px] py-[8px] text-[13px] font-bold text-success">✓ 해결함</span>
      ) : (
        <Link
          to={`/problems/${note.problemId}/solve`}
          className="h-[40px] shrink-0 rounded-control bg-brand px-[18px] text-[14px] leading-[40px] font-bold text-white"
        >
          다시 풀기
        </Link>
      )}
    </article>
  )
}
