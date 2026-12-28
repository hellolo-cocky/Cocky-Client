import { Link } from 'react-router-dom'
import { t } from '../lib/i18n'

export default function NotFoundPage() {
  return (
    <section className="flex min-h-[400px] flex-col items-center justify-center rounded-card bg-surface px-[20px] py-[80px] text-center shadow-card">
      <strong className="text-[44px] leading-[1.1] font-extrabold text-brand">404</strong>
      <h1 className="mt-[18px] text-[20px] font-bold text-ink">{t('페이지를 찾을 수 없어요')}</h1>
      <p className="mt-[10px] text-[14px] text-muted">{t('주소가 바뀌었거나 없는 페이지예요.')}</p>
      <Link to="/" className="mt-[26px] h-[44px] rounded-control bg-brand px-[22px] text-[14px] leading-[44px] font-bold text-white">
        {t('홈으로 가기')}
      </Link>
    </section>
  )
}
