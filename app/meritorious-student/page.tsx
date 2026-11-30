import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { MeritoriousStudentHero } from '@/components/MeritoriousStudent/Hero'
import { MeritoriousStudentGrid } from '@/components/MeritoriousStudent/StudentGrid'
import { MeritoriousYearProvider } from '@/components/MeritoriousStudent/YearContext'

export default function Page() {
  return (
    <main className='w-full'>
      <Navbar />

      <MeritoriousYearProvider>
        <MeritoriousStudentHero />
        <MeritoriousStudentGrid />
      </MeritoriousYearProvider>

      <Footer />
    </main>
  )
}
