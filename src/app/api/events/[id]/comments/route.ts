import { NextResponse } from 'next/server'
import { createComment, fetchComments } from '@/lib/comments'
import { isStatus } from '@/lib/status'

const ID_RE = /^[0-9a-f-]{36}$/i
type Ctx = { params: Promise<{ id: string }> }

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params
  if (!ID_RE.test(id)) return NextResponse.json({ error: 'bad request' }, { status: 400 })
  try {
    return NextResponse.json({ comments: await fetchComments(id) })
  } catch {
    return NextResponse.json({ error: 'server error' }, { status: 500 })
  }
}

export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params
  const b = await req.json().catch(() => null)
  const body = typeof b?.body === 'string' ? b.body.trim().slice(0, 1000) : ''
  if (!ID_RE.test(id) || !body || !isStatus(b.status)) {
    return NextResponse.json({ error: '상태와 내용을 확인해주세요' }, { status: 400 })
  }
  try {
    return NextResponse.json(await createComment({ event_id: id, body, status: b.status }), { status: 201 })
  } catch {
    return NextResponse.json({ error: '저장에 실패했어요' }, { status: 500 })
  }
}
