-- 일정 상태(이모지) + 일정 댓글
-- status: 'chick'(🐣) | 'turtle'(🐢). 기존 일정은 상태 없음(null)
alter table public.events
  add column status text check (status in ('chick', 'turtle'));

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  status text not null check (status in ('chick', 'turtle')),
  created_at timestamptz not null default now()
);
create index comments_event_idx on public.comments (event_id, created_at);

alter table public.comments enable row level security;
