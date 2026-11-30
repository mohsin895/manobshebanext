'use client'

import Image from 'next/image'
import { useEffect, useState, useCallback } from 'react'
import { downloadStudentCard } from '@/lib/downloadStudentCard'
import { useMeritoriousYear } from './YearContext'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? ''
const IMAGE_BASE_URL = process.env.NEXT_PUBLIC_IMAGE_BASE_URL ?? ''
const ALL_VALUE = 'all'

// API থেকে আসা ছবির পাথের আগে IMAGE_BASE_URL বসানো (পূর্ণ URL হলে যেমন আছে তেমনই থাকবে)
function buildPhotoUrl(path?: string | null) {
  if (!path) return '/demo.jpeg'
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path
  const base = IMAGE_BASE_URL.replace(/\/+$/, '')
  return `${base}/${path.replace(/^\/+/, '')}`
}

export type MeritoriousStudent = {
  id: string
  name: string
  fatherName: string
  motherName: string
  institutionName: string
  rollNumber: string
  className: string
  upazila: string
  category: 'talent-pool' | 'general'
  photo: string
  meritPosition: string
  marks: string
  year: string
}

type FilterOption = { id: number; name: string }

function InfoBadge({ icon, label }: { icon: string; label: string }) {
  return (
    <div className='flex flex-1 flex-col items-center justify-center gap-1 px-1 sm:px-2 text-center'>
      <Image src={icon} alt='' width={32} height={32} className='h-4 w-4 sm:h-5 sm:w-5 md:h-8 md:w-8' />
      <span
        className='
    font-bn
    text-center
    text-[10px]
    font-normal
    leading-[100%]
    tracking-normal
    text-[#4A4DE1]
    sm:text-[11px]
    md:text-[14px]
    md:font-medium
    md:leading-[16px]
    md:tracking-[-0.02em]
  '
      >
        {label}
      </span>
    </div>
  )
}

function InfoBadgeCategory({ icon, label }: { icon: string; label: string }) {
  return (
    <div className='flex flex-1 flex-col items-center justify-center gap-1 px-1 sm:px-2 text-center'>
      <Image src={icon} alt='' width={32} height={32} className='h-4 w-4 sm:h-5 sm:w-5 md:h-8 md:w-8' />
      <span
        className='
    font-bn
    text-center
    text-[10px]
    font-normal
    leading-[100%]
    tracking-[0]
    text-[#FE4711]
    sm:text-[11px]
    md:text-[14px]
    md:font-medium
    md:leading-[16px]
    md:tracking-[-0.02em]
  '
      >
        {label}
      </span>
    </div>
  )
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <p
      className='
    font-bn-serif
    text-[11px]
    font-normal
    leading-[15px]
    tracking-normal
    text-[#1C1D4A]
    break-words
    sm:text-[12px]
    sm:leading-[16px]
    md:text-[16px]
    md:font-medium
    md:leading-[24px]
  '
    >
      <span className='text-[#1C1D4A]'>{label}: </span>
      <span className='text-[#1C1D4A]'>{value}</span>
    </p>
  )
}

function StudentCard({ student }: { student: MeritoriousStudent }) {
  const [downloading, setDownloading] = useState(false)
  const categoryLabel = student.category === 'talent-pool' ? 'ট্যালেন্টপুল' : 'সাধারণ'
  const photoUrl = buildPhotoUrl(student.photo)

  const handleDownload = async () => {
    if (downloading) return
    setDownloading(true)
    try {
      await downloadStudentCard({ ...student, photo: photoUrl })
    } catch {
      alert('ছবি ডাউনলোড করা যায়নি, আবার চেষ্টা করুন')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div
      className='
        w-full
        max-w-[175px]
        h-full
        bg-[#E7EEFE]
        p-2
        flex
        flex-col
        gap-2
        rounded-tl-[14px]
        rounded-tr-[80px]
        rounded-br-[14px]
        rounded-bl-[14px]

        sm:max-w-[230px]
        sm:p-3
        sm:gap-2.5
        sm:rounded-tr-[110px]

        md:max-w-[315px]
        md:p-[12px]
        md:gap-2
        md:rounded-tl-[24px]
        md:rounded-tr-[200px]
        md:rounded-br-[24px]
        md:rounded-bl-[24px]
      '
    >
      {/* Avatar */}
      <div className='relative flex justify-center'>
        <div
          className='
            flex
            h-[104px]
            w-[104px]
            items-center
            justify-center
            rounded-full
            p-[2px]

            sm:h-[150px]
            sm:w-[150px]

            md:h-[248px]
            md:w-[248px]
            md:p-[3px]
          '
          style={{
            background: 'linear-gradient(315deg, #3FC2AC 0%, #4A4DE1 50%, #FE4711 100%)',
          }}
        >
          <div className='h-full w-full overflow-hidden rounded-full bg-white'>
            <Image src={photoUrl} alt={student.name} width={242} height={242} unoptimized className='h-full w-full rounded-full object-cover' />
          </div>
        </div>
      </div>

      {/* Info Badges */}
      <div
        className='
          flex
          w-full
          h-auto
          overflow-hidden
          rounded-[6px]
          border
          border-[#E5E7EB]
          bg-[#FAFBFF]
          p-1.5
          gap-1

          sm:p-2
          sm:gap-2

          md:mt-4
          md:h-[84px]
          md:rounded-[8px]
          md:p-[12px]
          md:gap-[8px]
        '
      >
        <InfoBadge icon='/s3.svg' label={`মেধাস্থান-${student.meritPosition}`} />

        <div className='w-px self-stretch bg-[#E5E7EB]' />

        <InfoBadgeCategory icon='/s2.svg' label={categoryLabel} />

        <div className='w-px self-stretch bg-[#E5E7EB]' />

        <InfoBadge icon='/s1.svg' label={`প্রাপ্ত নম্বর: ${student.marks}`} />
      </div>

      {/* Name */}
      <div className='mt-0.5 sm:mt-2 md:mt-4 flex flex-col items-start text-left'>
        <span
          className='
            font-bn
            text-[13px]
            font-semibold
            leading-[18px]
            tracking-normal
            text-[#1C1D4A]
            break-words

            sm:text-[15px]
            sm:leading-[20px]

            md:text-[20px]
            md:font-medium
            md:leading-[28px]
          '
        >
          {student.name}
        </span>
      </div>

      {/* Details */}
      <div className='mt-0.5 sm:mt-1 md:mt-3 flex flex-col gap-1 text-left'>
        <DetailLine label='রোল নম্বর' value={student.rollNumber} />
        <DetailLine label='শ্রেণি' value={student.className} />

        <DetailLine label='পিতা' value={student.fatherName} />

        <DetailLine label='বিদ্যালয়' value={student.institutionName} />

        <DetailLine label='উপজেলা' value={student.upazila} />
      </div>

      {/* Download button */}
      <button
        type='button'
        onClick={handleDownload}
        disabled={downloading}
        aria-label={`${student.name} এর ফটো কার্ড ডাউনলোড করুন`}
        className='
          font-bn
          mt-auto
          flex
          w-full
          items-center
          justify-center
          gap-1.5
          rounded-full
          bg-[#4A4DE1]
          py-2
          text-[11px]
          font-medium
          text-white
          transition-colors
          hover:bg-[#3b3ec4]
          disabled:cursor-not-allowed
          disabled:opacity-70

          sm:text-[13px]
          md:py-2.5
          md:text-[14px]
        '
      >
        <svg className='h-3.5 w-3.5 md:h-4 md:w-4' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
          <path d='M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2' />
        </svg>
        {downloading ? 'তৈরি হচ্ছে...' : 'ছবি ডাউনলোড'}
      </button>
    </div>
  )
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  hideAll = false,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  hideAll?: boolean
}) {
  return (
    <div className='relative flex-1 min-w-[140px]'>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className='
          font-bn
          w-full
          appearance-none
          rounded-[8px]
          border
          border-[#E5E7EB]
          bg-white
          px-4
          py-2.5
          pr-8
          text-[13px]
          text-[#1C1D4A]
          outline-none
          focus:border-[#4A4DE1]
          sm:text-[14px]
        '
      >
        {!hideAll && <option value={ALL_VALUE}>{label}</option>}
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <svg className='pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1C1D4A]' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
        <path d='M6 9l6 6 6-6' strokeLinecap='round' strokeLinejoin='round' />
      </svg>
    </div>
  )
}

function CategorySearchBar({
  classOptions,
  schoolOptions,
  yearOptions,
  classValue,
  categoryValue,
  schoolValue,
  yearValue,
  onClassChange,
  onCategoryChange,
  onSchoolChange,
  onYearChange,
}: {
  classOptions: { value: string; label: string }[]
  schoolOptions: { value: string; label: string }[]
  yearOptions: { value: string; label: string }[]
  classValue: string
  categoryValue: string
  schoolValue: string
  yearValue: string
  onClassChange: (v: string) => void
  onCategoryChange: (v: string) => void
  onSchoolChange: (v: string) => void
  onYearChange: (v: string) => void
}) {
  const categoryOptions = [
    { value: 'talent-pool', label: 'ট্যালেন্টপুল' },
    { value: 'general', label: 'সাধারণ' },
  ]

  return (
    <div className='mb-8 flex flex-wrap justify-center gap-2 sm:gap-3'>
      <FilterSelect label='শ্রেণি নির্বাচন' value={classValue} onChange={onClassChange} options={classOptions} />
      <FilterSelect label='বৃত্তি নির্বাচন' value={categoryValue} onChange={onCategoryChange} options={categoryOptions} />
      <FilterSelect label='বিদ্যালয় নির্বাচন' value={schoolValue} onChange={onSchoolChange} options={schoolOptions} />
      <FilterSelect label='সাল নির্বাচন' value={yearValue} onChange={onYearChange} options={yearOptions} hideAll />
    </div>
  )
}

export function MeritoriousStudentGrid() {
  const [classValue, setClassValue] = useState(ALL_VALUE)
  const [categoryValue, setCategoryValue] = useState(ALL_VALUE)
  const [schoolValue, setSchoolValue] = useState(ALL_VALUE)

  const [classOptions, setClassOptions] = useState<FilterOption[]>([])
  const [schoolOptions, setSchoolOptions] = useState<FilterOption[]>([])
  const [yearOptions, setYearOptions] = useState<number[]>([])
  const { year: yearValue, setYear: setYearValue } = useMeritoriousYear()
  const [filtersLoaded, setFiltersLoaded] = useState(false)

  const [students, setStudents] = useState<MeritoriousStudent[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(false)

  // ফিল্টারের অপশন একবার লোড করা হয়; সবচেয়ে নতুন সাল ডিফল্ট হিসেবে বসে
  useEffect(() => {
    fetch(`${API_BASE_URL}/meritorious-students/filters`, { headers: { Accept: 'application/json' } })
      .then(res => (res.ok ? res.json() : null))
      .then(json => {
        if (json) {
          setClassOptions(json.classes ?? [])
          setSchoolOptions(json.schools ?? [])
          const years: number[] = (json.years ?? []).map((y: number | string) => Number(y)).filter((y: number) => !Number.isNaN(y))
          years.sort((a, b) => b - a)
          setYearOptions(years)
          if (years.length > 0) setYearValue(String(years[0]))
        }
      })
      .catch(() => {})
      .finally(() => setFiltersLoaded(true))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchStudents = useCallback(
    async (targetPage: number, replace: boolean) => {
      setLoading(true)
      try {
        const params = new URLSearchParams({ page: String(targetPage), per_page: '12' })
        if (classValue !== ALL_VALUE) params.set('class_id', classValue)
        if (categoryValue !== ALL_VALUE) params.set('category', categoryValue)
        if (schoolValue !== ALL_VALUE) params.set('school_id', schoolValue)
        if (yearValue) params.set('year', yearValue)

        const res = await fetch(`${API_BASE_URL}/meritorious-students?${params.toString()}`, {
          headers: { Accept: 'application/json' },
        })
        const json = await res.json()

        setStudents(prev => (replace ? json.data : [...prev, ...json.data]))
        setHasMore(Boolean(json.hasMore))
        setPage(targetPage)
      } catch (err) {
        // keep whatever was already loaded on failure
      } finally {
        setLoading(false)
      }
    },
    [classValue, categoryValue, schoolValue, yearValue]
  )

  // ফিল্টার (বা সাল) বদলালে প্রথম পেজ থেকে আবার আনা হয়।
  // সবচেয়ে নতুন সাল ঠিক হওয়ার আগে ডাটা আনা হয় না, যাতে সব সালের ডাটা একবার ঝলকে না আসে।
  useEffect(() => {
    if (!filtersLoaded) return
    fetchStudents(1, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersLoaded, classValue, categoryValue, schoolValue, yearValue])

  const classSelectOptions = classOptions.map(c => ({ value: String(c.id), label: c.name }))
  const schoolSelectOptions = schoolOptions.map(s => ({ value: String(s.id), label: s.name }))
  const yearSelectOptions = yearOptions.map(y => ({ value: String(y), label: String(y) }))

  return (
    <section className='w-full py-8 sm:py-10 md:py-14'>
      <div className='mx-auto w-full max-w-[1320px] px-4 md:px-0'>
        <CategorySearchBar
          classOptions={classSelectOptions}
          schoolOptions={schoolSelectOptions}
          yearOptions={yearSelectOptions}
          classValue={classValue}
          categoryValue={categoryValue}
          schoolValue={schoolValue}
          yearValue={yearValue}
          onClassChange={setClassValue}
          onCategoryChange={setCategoryValue}
          onSchoolChange={setSchoolValue}
          onYearChange={setYearValue}
        />

        {students.length === 0 && !loading ? (
          <p className='font-bn py-10 text-center text-[14px] text-[#1C1D4A]'>কোনো তথ্য পাওয়া যায়নি</p>
        ) : (
          <div className='flex justify-center'>
            <div className='grid grid-cols-2 items-stretch justify-items-center gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-6'>
              {students.map(student => (
                <StudentCard key={student.id} student={student} />
              ))}
            </div>
          </div>
        )}

        {hasMore && (
          <div className='mt-6 sm:mt-8 flex justify-center'>
            <button
              type='button'
              disabled={loading}
              onClick={() => fetchStudents(page + 1, false)}
              className='
                font-bn
                rounded-full
                bg-[#FF6B35]
                px-6
                py-2.5
                text-[13px]
                font-medium
                text-white
                transition-colors
                hover:bg-[#e95d2d]
                disabled:cursor-not-allowed
                disabled:opacity-70
                focus:outline-none
                focus:ring-2
                focus:ring-[#FF6B35]/50

                sm:px-8
                sm:py-3
                sm:text-[14px]
              '
            >
              {loading ? 'লোড হচ্ছে...' : 'আরও দেখুন'}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
