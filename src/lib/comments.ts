import 'server-only'
import { supabaseAdmin } from '@/lib/supabase-admin'
import type { Status } from '@/lib/status'

export type CommentRow = {
  id: string
  event_id: string
  body: string
  status: Status
  created_at: string
}

const COLS = 'id,event_id,body,status,created_at'

export async function fetchComments(eventId: string): Promise<CommentRow[]> {
  const { data, error } = await supabaseAdmin()
    .from('comments')
    .select(COLS)
    .eq('event_id', eventId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data as CommentRow[]
}

export async function createComment(c: Pick<CommentRow, 'event_id' | 'body' | 'status'>): Promise<CommentRow> {
  const { data, error } = await supabaseAdmin().from('comments').insert(c).select(COLS).single()
  if (error) throw error
  return data as CommentRow
}

/** 존재하지 않으면 false */
export async function deleteComment(id: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin().from('comments').delete().eq('id', id).select('id')
  if (error) throw error
  return !!data?.length
}
