'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Shield, Zap, TrendingUp, CheckCircle2, ChevronRight,
  Trophy, Clock, CreditCard, Star, Users, BarChart3
} from 'lucide-react'
import Navbar from '@/components/Navbar'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
}

const stagger = {
  visible: { transition: { staggerChildren: 0.12 } },
}

const PHASE1_PRICE = process.env.NEXT_PUBLIC_PHASE1_PRICE || '99'
const PHASE2_PRICE = process.env.NEXT_PUBLIC_PHASE2_PRICE || '79'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background overflow-hidden">
      <Navbar />

      {/* Background elements */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-violet-500/8 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-emerald-500/8 rounded-full blur-3xl" />
      </div>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-blue-500/20 text-sm text-blue-400 mb-8">
              <Zap className="w-4 h-4" />
              <span>Trusted by 500+ traders worldwide</span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
            >
              Prop Firm Passing
              <span className="block gradient-text">Fast & Reliable</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
            >
              Submit your prop firm account, track your challenge progress in real-time
              with our animated timeline, and get funded faster than ever.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all duration-200 glow-blue group"
              >
                Get Started
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-8 py-4 glass hover:bg-white/8 text-white font-semibold rounded-xl transition-all duration-200 border border-white/10"
              >
                Login to Dashboard
              </Link>
            </motion.div>
          </motion.div>

          {/* Animated rabbit preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="mt-20 max-w-3xl mx-auto glass rounded-2xl p-6 border border-white/10"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">Phase 1 · FTMO $100K</span>
              <span className="text-sm text-emerald-400">Day 4 of 7</span>
            </div>
            <div className="relative h-12 rabbit-track rounded-full overflow-visible">
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-900/50 to-emerald-900/50" />
              <div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all"
                style={{ width: '57%' }}
              />
              <motion.div
                className="absolute top-1/2 -translate-y-1/2 text-2xl"
                style={{ left: '54%' }}
                animate={{ y: [-2, 2, -2] }}
                transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                🐇
              </motion.div>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 text-lg">🏁</div>
            </div>
            <div className="flex justify-between mt-3 text-xs text-muted-foreground">
              <span>Start</span>
              <span className="text-blue-400 font-medium">3 days, 14 hours remaining</span>
              <span>Finish</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="py-12 px-4 border-y border-border">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Shield, label: 'Secure Payments', sub: 'NowPayments crypto' },
              { icon: Clock, label: '7-Day Phases', sub: 'Guaranteed timeline' },
              { icon: TrendingUp, label: '94% Pass Rate', sub: 'Across all firms' },
              { icon: Users, label: '500+ Clients', sub: 'And counting' },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex flex-col items-center text-center gap-2 p-4 glass rounded-xl">
                <Icon className="w-6 h-6 text-blue-400" />
                <span className="font-semibold text-sm">{label}</span>
                <span className="text-xs text-muted-foreground">{sub}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-14"
          >
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold mb-4">
              How It Works
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground max-w-xl mx-auto">
              Three simple steps to get your prop firm challenge completed
            </motion.p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                icon: CreditCard,
                title: 'Submit & Pay',
                description:
                  'Submit your prop firm account details and pay for Phase 1 using crypto or fiat via NowPayments.',
              },
              {
                step: '02',
                icon: BarChart3,
                title: 'We Trade',
                description:
                  'Our expert traders handle your challenge. Track progress live with the animated racing rabbit.',
              },
              {
                step: '03',
                icon: Trophy,
                title: 'Get Funded',
                description:
                  'Phase passed! Proceed to Phase 2 if needed, then collect your funded account credentials.',
              },
            ].map((item) => (
              <motion.div
                key={item.step}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="glass rounded-2xl p-6 border border-white/8 hover:border-blue-500/30 transition-all duration-300 group"
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl font-bold text-blue-500/30 group-hover:text-blue-500/50 transition-colors">
                    {item.step}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-blue-600/15 flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-blue-400" />
                  </div>
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-14"
          >
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold mb-4">
              Simple Pricing
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground">
              Pay per phase. Only pay when you&apos;re ready to start.
            </motion.p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="glass rounded-2xl p-8 border border-white/10"
            >
              <div className="text-sm text-blue-400 font-medium mb-2">Phase 1</div>
              <div className="text-4xl font-bold mb-1">${PHASE1_PRICE}</div>
              <div className="text-muted-foreground text-sm mb-6">7-day challenge period</div>
              <ul className="space-y-3">
                {['Expert professional trader', 'Real-time progress tracking', 'Animated rabbit timeline', 'Email confirmations'].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="glass rounded-2xl p-8 border border-blue-500/30 glow-blue relative"
            >
              <div className="absolute top-4 right-4 px-2 py-1 bg-blue-600 rounded-full text-xs font-medium">
                Popular
              </div>
              <div className="text-sm text-emerald-400 font-medium mb-2">Phase 2</div>
              <div className="text-4xl font-bold mb-1">${PHASE2_PRICE}</div>
              <div className="text-muted-foreground text-sm mb-6">7-day verification period</div>
              <ul className="space-y-3">
                {['Continuation of Phase 1', 'Priority support', 'Advanced tracking dashboard', 'Instant email updates'].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.h2
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-3xl font-bold text-center mb-12"
          >
            What Traders Say
          </motion.h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: 'Alex K.',
                firm: 'FTMO $100K',
                text: 'Phase 1 passed in 5 days. The rabbit timeline made it so easy to track. Already submitted Phase 2.',
                rating: 5,
              },
              {
                name: 'Maria S.',
                firm: 'MyFundedFX $200K',
                text: 'Professional service. Payment was instant with crypto. Got my funded account within 2 weeks total.',
                rating: 5,
              },
              {
                name: 'James L.',
                firm: 'TopStep $150K',
                text: 'The admin panel updates are fast. Admin changed my status to passed within hours. Highly recommend.',
                rating: 5,
              },
            ].map((t) => (
              <motion.div
                key={t.name}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="glass rounded-2xl p-6 border border-white/8"
              >
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">&quot;{t.text}&quot;</p>
                <div>
                  <div className="font-medium text-sm">{t.name}</div>
                  <div className="text-xs text-blue-400">{t.firm}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
          >
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold mb-6">
              Ready to Get Funded?
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground mb-8">
              Join hundreds of traders who&apos;ve passed their challenges with us.
            </motion.p>
            <motion.div variants={fadeUp}>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all duration-200 glow-blue text-lg"
              >
                Start Now — Phase 1 from ${PHASE1_PRICE}
                <ChevronRight className="w-5 h-5" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="font-bold text-lg gradient-text">PropFirmPassing</div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link>
            <a href="mailto:support@propfirmpassing.online" className="hover:text-foreground transition-colors">Contact</a>
          </div>
          <div className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} PropFirmPassing. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
