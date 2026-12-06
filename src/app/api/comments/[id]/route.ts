import { NextResponse } from 'next/server'
import { deleteComment } from '@/lib/comments'

const ID_RE = /^[0-9a-f-]{36}$/i

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!ID_RE.test(id)) return NextResponse.json({ error: 'bad request' }, { status: 400 })
  try {
    return (await deleteComment(id))
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: 'not found' }, { status: 404 })
  } catch {
    return NextResponse.json({ error: '삭제에 실패했어요' }, { status: 500 })
  }
}
