// 일정/댓글 상태값. 클라이언트·서버 공용
export const STATUSES = [
  { key: 'chick', emoji: '🐣', label: '알에서 나오는 병아리' },
  { key: 'turtle', emoji: '🐢', label: '거북이' },
] as const

export type Status = (typeof STATUSES)[number]['key']

export const isStatus = (v: unknown): v is Status => STATUSES.some((s) => s.key === v)

export const statusEmoji = (s: Status | null | undefined) => STATUSES.find((x) => x.key === s)?.emoji ?? ''
