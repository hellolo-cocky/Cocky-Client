import clsx from 'clsx'
import { t } from '../../lib/i18n'

export default function SundayNotice({ className }: { className?: string }) {
  return (
    <section className={clsx('flex items-start gap-[16px] rounded-card bg-[#fff6e0] px-[26px] py-[22px]', className)} role="status">
      <span className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-[#fdeab8] text-[18px]" aria-hidden="true">
        🔎
      </span>
      <div>
        <h2 className="text-[17px] font-bold text-[#8a5f14]">{t('오늘은 일요일 열람 모드예요')}</h2>
        <p className="mt-[8px] text-[14px] leading-[1.7] text-[#a07a1d]">
          {t('새 문제 풀이와 제출은 막혀 있어요. 랭킹과 피드백만 볼 수 있고, 월요일 0시에 다시 열려요.')}
        </p>
      </div>
    </section>
  )
}
