'use client'

import { createContext, useContext, useState, ReactNode } from 'react'

// Hero (শিরোনাম + পরিসংখ্যান) এবং Grid (ফিল্টার) এর মধ্যে নির্বাচিত সাল শেয়ার করার জন্য
type YearCtx = {
  year: string // ইংরেজি অঙ্কে, যেমন "2026"। লোড হওয়ার আগে খালি
  setYear: (y: string) => void
}

const MeritoriousYearContext = createContext<YearCtx>({ year: '', setYear: () => {} })

export function MeritoriousYearProvider({ children }: { children: ReactNode }) {
  const [year, setYear] = useState('')
  return <MeritoriousYearContext.Provider value={{ year, setYear }}>{children}</MeritoriousYearContext.Provider>
}

export const useMeritoriousYear = () => useContext(MeritoriousYearContext)
