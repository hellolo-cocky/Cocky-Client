import { t } from '../../lib/i18n'

export default function ServerUnavailable({ onRetry }: { onRetry: () => void }) {
  return (
    <section className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-[20px] text-center" role="alert">
      <h1 className="text-[20px] font-bold text-ink">{t('서버에 연결하지 못했어요')}</h1>
      <p className="mt-[10px] text-[14px] text-muted">{t('로그인은 그대로 유지돼요. 잠시 후 다시 시도해 주세요.')}</p>
      <button type="button" onClick={onRetry} className="mt-[26px] h-[44px] rounded-control bg-brand px-[22px] text-[14px] font-bold text-white">
        {t('다시 시도')}
      </button>
    </section>
  )
}
