import { Suspense } from 'react'
import { connection } from 'next/server'
import MonthView from '@/components/MonthView'
import { todayKey } from '@/lib/date'

async function Month({ searchParams }: { searchParams: PageProps<'/month'>['searchParams'] }) {
  await connection()
  const { ym } = await searchParams
  const month = typeof ym === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(ym) ? ym : undefined
  return <MonthView key={month} today={todayKey()} month={month} />
}

export default function Page(props: PageProps<'/month'>) {
  return (
    <Suspense>
      <Month searchParams={props.searchParams} />
    </Suspense>
  )
}
