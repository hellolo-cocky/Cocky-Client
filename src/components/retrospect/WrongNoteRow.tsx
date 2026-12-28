import { Link } from 'react-router-dom'
import LevelPill from '../ui/LevelPill'
import Pill from '../ui/Pill'
import { verdictLabel } from '../../lib/verdict'
import type { ProblemLevel } from '../../lib/problem'
import { t } from '../../lib/i18n'
import type { Verdict } from '../../api/types'

export type WrongNote = {
  submissionId: number
  problemId: number
  problemTitle: string
  level: ProblemLevel
  verdict: Verdict
  solved: boolean
}

export default function WrongNoteRow({ note, closed }: { note: WrongNote; closed: boolean }) {
  return (
    <article className="flex flex-wrap items-center gap-y-[12px] rounded-card bg-surface px-[18px] py-[18px] shadow-card sm:flex-nowrap sm:px-[26px] sm:py-[22px]">
      <div className="flex shrink-0 flex-row items-center gap-[8px] sm:w-[110px] sm:flex-col sm:items-start">
        <LevelPill level={note.level} />
        <Pill tone={note.solved ? 'success' : 'danger'}>{verdictLabel(note.verdict)}</Pill>
      </div>

      <div className="min-w-0 flex-1 basis-full sm:ml-[14px] sm:basis-auto">
        <h3 className="text-[17px] font-bold text-ink">
          {t('{id}번 {title}', { id: note.problemId, title: note.problemTitle })}
        </h3>
        <p className="mt-[8px] truncate text-[14px] text-muted">{note.solved ? t('다시 풀어서 맞혔어요.') : closed ? t('마감된 문제예요. 테스트 실행만 할 수 있어요.') : t('아직 다시 풀지 않았어요.')}</p>
      </div>

      <Link to={`/submissions/${note.submissionId}`} className="mr-[10px] h-[40px] shrink-0 rounded-control border border-line px-[16px] text-[14px] leading-[38px] font-bold text-ink">
        {t('내 제출 보기')}
      </Link>

      {note.solved ? (
        <span className="shrink-0 rounded-chip bg-success-soft px-[14px] py-[8px] text-[13px] font-bold text-success">{t('✓ 해결함')}</span>
      ) : (
        <Link
          to={`/problems/${note.problemId}/solve`}
          className={`h-[40px] shrink-0 rounded-control px-[18px] text-[14px] leading-[40px] font-bold ${closed ? 'bg-pill text-ink' : 'bg-brand text-white'}`}
        >
          {closed ? t('연습하기') : t('다시 풀기')}
        </Link>
      )}
    </article>
  )
}
