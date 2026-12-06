'use client'

import { useState } from 'react'
import StatusPicker from '@/components/StatusPicker'
import { invalidate, updateCache, useCached } from '@/lib/cache'
import type { CommentRow } from '@/lib/comments'
import type { EventComment, EventRow, TimelineData } from '@/lib/events'
import { statusEmoji, type Status } from '@/lib/status'

type Data = { comments: CommentRow[] }

// 메인 타임라인 캐시에 들어 있는 같은 일정의 댓글도 바로 맞춰 둔다
function patchTimeline(eventId: string, fn: (list: EventComment[]) => EventComment[]) {
  const fix = (evs: EventRow[]) => evs.map((e) => (e.id === eventId ? { ...e, comments: fn(e.comments ?? []) } : e))
  updateCache<TimelineData>('timeline', (t) => ({
    ...t,
    past: { ...t.past, events: fix(t.past.events) },
    todayEvents: fix(t.todayEvents),
    future: { ...t.future, events: fix(t.future.events) },
  }))
}

/** 일정 아래 댓글 목록 + 작성 (텍스트만) */
export default function Comments({ eventId }: { eventId: string }) {
  const key = `comments:${eventId}`
  const { data } = useCached<Data>(key, `/api/events/${eventId}/comments`)
  const [body, setBody] = useState('')
  const [status, setStatus] = useState<Status | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (saving || !status || !body.trim()) return
    setSaving(true)
    setError('')
    try {
      const res = await fetch(`/api/events/${eventId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body, status }),
      })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(d.error ?? '저장에 실패했어요')
      const c = d as CommentRow
      updateCache<Data>(key, (old) => ({ comments: [...old.comments, c] }))
      patchTimeline(eventId, (l) => [...l, { id: c.id, body: c.body, status: c.status, created_at: c.created_at }])
      setBody('')
      setStatus(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : '저장에 실패했어요')
    }
    setSaving(false)
  }

  async function remove(id: string) {
    if (!confirm('댓글을 지울까요?')) return
    const res = await fetch(`/api/comments/${id}`, { method: 'DELETE' }).catch(() => null)
    if (res?.ok) {
      updateCache<Data>(key, (old) => ({ comments: old.comments.filter((c) => c.id !== id) }))
      patchTimeline(eventId, (l) => l.filter((c) => c.id !== id))
    } else {
      invalidate(key)
    }
  }

  const comments = data?.comments ?? []

  return (
    <section className="flex flex-col gap-2 rounded-xl bg-black/[0.03] p-3">
      {comments.map((c) => (
        <div key={c.id} className="flex items-start gap-2 text-sm">
          <p className="min-w-0 flex-1 whitespace-pre-wrap break-words">
            {statusEmoji(c.status)} : {c.body}
          </p>
          <button type="button" onClick={() => remove(c.id)} className="shrink-0 text-xs text-zinc-400">
            삭제
          </button>
        </div>
      ))}
      <form onSubmit={submit} className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <StatusPicker value={status} onChange={setStatus} size="sm" />
          <input
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={1000}
            placeholder="댓글"
            className="h-9 min-w-0 flex-1 rounded-xl border border-black/15 bg-background px-3 text-base outline-none focus:border-black"
          />
          <button type="submit" disabled={!status || !body.trim() || saving} className="h-9 shrink-0 px-1 text-sm font-semibold disabled:opacity-30">
            {saving ? '…' : '등록'}
          </button>
        </div>
        {error && <p className="text-xs text-red-500">{error}</p>}
      </form>
    </section>
  )
}
