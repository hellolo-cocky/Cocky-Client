import PageHeading from '../components/ui/PageHeading'
import { t } from '../lib/i18n'

export default function BoardPage() {
  return (
    <div className="pt-[8px]">
      <PageHeading title={t('게시판')} description={t('문제 풀이 질문과 팁을 나눠요.')} />

      <section className="mt-[22px] flex min-h-[400px] flex-col items-center justify-center rounded-card bg-surface px-[40px] py-[64px] text-center shadow-card">
        <span className="flex size-[56px] items-center justify-center rounded-full bg-brand-soft text-[22px]" aria-hidden="true">
          📝
        </span>
        <h2 className="mt-[22px] text-[20px] font-bold text-ink">{t('게시판은 준비 중이에요')}</h2>
        <p className="mt-[12px] text-[14px] text-muted">
          {t('문제 풀이 질문과 팁을 나눌 수 있는 게시판이 곧 열려요.')}
          <br />
          {t('조금만 기다려 주세요!')}
        </p>
      </section>
    </div>
  )
}
