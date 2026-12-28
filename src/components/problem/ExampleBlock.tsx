import { useState } from 'react'
import { t } from '../../lib/i18n'

export default function ExampleBlock({ title, body }: { title: string; body: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(body)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="min-w-0">
      <div className="flex items-center">
        <h3 className="text-[15px] font-bold text-ink">{title}</h3>
        <button type="button" onClick={copy} className="ml-auto rounded-chip bg-pill px-[10px] py-[4px] text-[12px] font-bold text-muted">
          {copied ? t('복사됨') : t('복사')}
        </button>
      </div>
      <pre className="mt-[12px] min-h-[140px] overflow-x-auto rounded-control bg-pill px-[18px] py-[16px] font-mono text-[14px] leading-[1.7] text-ink">{body}</pre>
    </div>
  )
}
