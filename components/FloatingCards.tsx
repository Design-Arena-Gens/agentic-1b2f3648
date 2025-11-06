'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

export default function FloatingCards() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const cards = [
    {
      icon: '📊',
      title: 'Data Ingestion',
      description: 'Multi-source pipeline',
      position: { top: '15%', left: '10%' },
      delay: 0,
    },
    {
      icon: '🧠',
      title: 'AI Processing',
      description: 'Neural networks',
      position: { top: '25%', right: '15%' },
      delay: 0.2,
    },
    {
      icon: '⚡',
      title: 'Real-time Analysis',
      description: 'Sub-50ms latency',
      position: { bottom: '30%', left: '8%' },
      delay: 0.4,
    },
    {
      icon: '🔄',
      title: 'Workflow Automation',
      description: 'Intelligent orchestration',
      position: { bottom: '25%', right: '12%' },
      delay: 0.6,
    },
  ]

  return (
    <>
      {cards.map((card, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: card.delay + 1, duration: 0.6 }}
          className="absolute z-0 hidden lg:block"
          style={card.position}
        >
          <motion.div
            animate={{
              y: [0, -15, 0],
              rotateY: [0, 5, 0, -5, 0],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: index * 0.5,
            }}
            className="group cursor-pointer"
          >
            <div className="relative overflow-hidden rounded-xl border border-blue-500/10 bg-gradient-to-br from-gray-900/80 to-gray-950/80 p-6 backdrop-blur-md transition-all duration-300 hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/20">
              {/* Glow effect */}
              <div className="absolute -inset-[1px] rounded-xl bg-gradient-to-r from-blue-600 to-blue-400 opacity-0 blur transition-opacity duration-300 group-hover:opacity-20" />

              <div className="relative">
                <div className="mb-3 text-3xl">{card.icon}</div>
                <div className="mb-1 text-sm font-semibold text-white">{card.title}</div>
                <div className="text-xs text-gray-500">{card.description}</div>
              </div>

              {/* Animated corner accent */}
              <motion.div
                className="absolute right-0 top-0 h-px w-0 bg-gradient-to-r from-transparent via-blue-400 to-transparent"
                initial={{ width: 0 }}
                whileHover={{ width: '100%' }}
                transition={{ duration: 0.4 }}
              />
              <motion.div
                className="absolute bottom-0 left-0 h-px w-0 bg-gradient-to-r from-transparent via-blue-400 to-transparent"
                initial={{ width: 0 }}
                whileHover={{ width: '100%' }}
                transition={{ duration: 0.4, delay: 0.1 }}
              />
            </div>
          </motion.div>
        </motion.div>
      ))}
    </>
  )
}
