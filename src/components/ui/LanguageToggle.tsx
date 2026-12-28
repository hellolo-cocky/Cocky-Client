import clsx from 'clsx'
import { useLang } from '../../hooks/useLang'
import { setLang, t, type Lang } from '../../lib/i18n'

// 지금 화면 언어를 못 읽어도 고를 수 있게 각 언어 이름은 그 언어로 적는다.
const options: { lang: Lang; label: string; short: string }[] = [
  { lang: 'ko', label: '한국어', short: '한' },
  { lang: 'ja', label: '日本語', short: '日' },
]

export default function LanguageToggle({ className }: { className?: string }) {
  const lang = useLang()

  return (
    <div role="group" aria-label={t('언어')} className={clsx('shrink-0 rounded-full bg-black p-[2px]', className)}>
      <div className="relative grid grid-cols-2">
        <span
          aria-hidden="true"
          className={clsx(
            'absolute inset-y-0 left-0 w-1/2 rounded-full bg-white transition-transform duration-200 ease-out motion-reduce:transition-none',
            lang === 'ja' && 'translate-x-full',
          )}
        />
        {options.map((option) => (
          <button
            key={option.lang}
            type="button"
            lang={option.lang}
            aria-label={option.label}
            aria-pressed={lang === option.lang}
            onClick={() => setLang(option.lang)}
            className={clsx(
              'relative h-[30px] min-w-[28px] rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors sm:px-[10px] md:px-[14px]',
              lang === option.lang ? 'text-black' : 'text-white/60 hover:text-white',
            )}
          >
            <span className="sm:hidden">{option.short}</span>
            <span className="hidden sm:inline">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
