import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import DayView from '@/components/DayView'

async function Day({ params, searchParams }: PageProps<'/days/[date]'>) {
  const { date } = await params
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) notFound()
  // 월 보기에서 들어왔으면 뒤로가기 시 그 달로 돌아간다
  const { from } = await searchParams
  const backHref = typeof from === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(from) ? `/month?ym=${from}` : '/'
  return <DayView date={date} backHref={backHref} />
}

export default function Page(props: PageProps<'/days/[date]'>) {
  return (
    <Suspense fallback={<p className="p-8 text-center text-sm opacity-50">좀만 기다려줘엇...</p>}>
      <Day {...props} />
    </Suspense>
  )
}
