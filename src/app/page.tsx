import dynamic from 'next/dynamic'
import Hero from '@/components/sections/Hero'
import LogoMarquee from '@/components/sections/LogoMarquee'

const Problem = dynamic(() => import('@/components/sections/Problem'))
const HowItWorks = dynamic(() => import('@/components/sections/HowItWorks'))
const Features = dynamic(() => import('@/components/sections/Features'))
const GlobalReach = dynamic(() => import('@/components/sections/GlobeCTA'))
const SuccessNumbers = dynamic(() => import('@/components/sections/SuccessNumbers'))
const Testimonials = dynamic(() => import('@/components/sections/Testimonials'))
const Pricing = dynamic(() => import('@/components/sections/Pricing'))
const FAQ = dynamic(() => import('@/components/sections/FAQ'))
const FinalCTA = dynamic(() => import('@/components/sections/FinalCTA'))

export default function Home() {
  return (
    <main>
      <Hero />
      <LogoMarquee />
      <Problem />
      <HowItWorks />
      <Features />
      <SuccessNumbers />
      <Testimonials />
      <Pricing />
      <FAQ />
      <FinalCTA />
      <GlobalReach />
    </main>
  )
}
