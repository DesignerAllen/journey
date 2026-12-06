'use client'

import { cn } from '@/lib/utils'
import { STATUSES, type Status } from '@/lib/status'

type Props = { value: Status | null; onChange: (s: Status) => void; size?: 'md' | 'sm' }

/** 🐣 / 🐢 중 하나를 고르는 토글 */
export default function StatusPicker({ value, onChange, size = 'md' }: Props) {
  return (
    <div role="radiogroup" aria-label="상태" className="flex gap-2">
      {STATUSES.map((s) => (
        <button
          key={s.key}
          type="button"
          role="radio"
          aria-checked={value === s.key}
          aria-label={s.label}
          title={s.label}
          onClick={() => onChange(s.key)}
          className={cn(
            'flex items-center justify-center rounded-xl border transition',
            size === 'md' ? 'h-12 w-14 text-2xl' : 'h-9 w-10 text-lg',
            value === s.key ? 'border-black bg-black/5' : 'border-black/15 opacity-40',
          )}
        >
          {s.emoji}
        </button>
      ))}
    </div>
  )
}
