'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useLanguage } from '@/app/context/LanguageContext'
import { useMeritoriousYear } from './YearContext'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? ''

const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']

const toBnDigits = (num: number | string) => {
  return String(num)
    .split('')
    .map(d => bnDigits[Number(d)] ?? d)
    .join('')
}

type Stats = {
  talentPool: number
  generalGrade: number
  totalAwarded: number
}

type StatPillProps = {
  label: string
  value: number
}

function StatPill({ label, value }: StatPillProps) {
  return (
    <div
      className='
        flex
        w-[100%]
        h-[78px]
        flex-col
        items-center
        justify-between
        rounded-[16px]
        border
        border-[#C8C8C8]
        px-[16px]
        py-[12px]

        md:w-full
        md:max-w-[424px]
        md:h-[140px]
        md:justify-center
        md:gap-[10px]
        md:rounded-[24px]
        md:px-[24px]
        md:py-[24px]

        backdrop-blur-[16px]
      '
      style={{
        background: 'linear-gradient(180deg, rgba(128,128,128,0.5) 0%, rgba(26,26,26,0.5) 90.19%)',
      }}
    >
      <p
        className='
          text-center
          font-bn
          text-[14px]
          font-normal
          leading-[100%]
          text-white

          md:text-[20px]
          md:leading-[24px]
        '
      >
        {label}
      </p>
      <p
        className='
          font-bn
          text-[24px]
          font-bold
          leading-[100%]
          text-[#FF6B35]

          md:text-[48px]
        '
      >
        {toBnDigits(value)}
      </p>
    </div>
  )
}

export function MeritoriousStudentHero() {
  const { t } = useLanguage()
  const isBn = t('hero.title') === 'আপনার স্বপ্নের পথে এগিয়ে যান'

  const { year } = useMeritoriousYear()
  const [stats, setStats] = useState<Stats>({ talentPool: 0, generalGrade: 0, totalAwarded: 0 })

  // সাল বদলালে পরিসংখ্যানও সেই সালের হিসেবে আসবে। সাল ঠিক হওয়ার আগে অপেক্ষা করা হয়
  useEffect(() => {
    if (!year) return
    fetch(`${API_BASE_URL}/meritorious-students/stats?year=${year}`, { headers: { Accept: 'application/json' } })
      .then(res => (res.ok ? res.json() : null))
      .then(json => {
        if (json) setStats(json)
      })
      .catch(() => {
        // keep zeros on failure rather than breaking the page
      })
  }, [year])

  return (
    <section className='p-1 mt-[65px]  md:mt-[115px] '>
      <div className='relative mx-auto w-full max-w-[1400px]'>
        <div
          className='
        relative
        mx-auto
        w-full
        h-[420px]

        md:h-[832px]
      '
        >
          <div
            className='
          absolute
          inset-0
          overflow-hidden
          rounded-[20px]
          md:rounded-[32px]
          shadow-xl
        '
          >
            {/* Background Image + Gradient */}
            <div
              className="
    absolute inset-0
    bg-cover bg-center bg-no-repeat
    bg-[url('/meritoriousm.svg')]
    md:bg-[url('/meritorious.svg')]
  "
            />

            {/* Content */}
            <div className='relative z-10 flex h-full flex-col items-center justify-center gap-5 p-5 text-center md:gap-8'>
              {/* Badge */}
              <div
                className='
              inline-flex
              items-center

            '
              >
                <Image src='/meritorias.svg' alt='মেধাবৃত্তি' width={250} height={150} className='h-[100px] w-[150px] md:h-[150px] md:w-[250px]' />
              </div>
              {/* Title */}
              <h1 className='font-bn text-[24px] font-normal leading-[32px] text-[#FF6B35] md:text-[48px] md:leading-[64px]'>
                {isBn ? 'কৃতি শিক্ষার্থী' : 'Meritorious Students'}
                {year ? `-${isBn ? toBnDigits(year) : year}` : ''}
              </h1>{' '}
              {/* Stats */}
              <div className='mt-auto mb-0 w-full'>
                <div className='grid grid-cols-3 place-items-center gap-2 md:gap-3'>
                  <StatPill label='ট্যালেন্টপুল' value={stats.talentPool} />
                  <StatPill label='সাধারণ গ্রেড' value={stats.generalGrade} />
                  <StatPill label='মোট বৃত্তিপ্রাপ্ত' value={stats.totalAwarded} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
