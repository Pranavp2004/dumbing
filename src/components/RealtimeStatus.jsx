import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

export default function RealtimeStatus() {
  const [detectionCount, setDetectionCount] = useState(2847)
  const [activeAlerts, setActiveAlerts] = useState(3)
  const [fps, setFps] = useState(28)

  useEffect(() => {
    const interval = setInterval(() => {
      setDetectionCount(prev => prev + Math.floor(Math.random() * 5))
      setActiveAlerts(Math.floor(Math.random() * 8))
      setFps(25 + Math.floor(Math.random() * 8))
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  const metrics = [
    {
      label: 'Real-Time Detections',
      value: detectionCount.toLocaleString(),
      unit: '/session',
      icon: '📊',
      color: 'from-primary-500 to-primary-600'
    },
    {
      label: 'Active Alerts',
      value: activeAlerts,
      unit: 'now',
      icon: '⚠️',
      color: 'from-rose-500 to-rose-600'
    },
    {
      label: 'Processing FPS',
      value: fps,
      unit: 'fps',
      icon: '⚡',
      color: 'from-accent-cyan to-primary-500'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {metrics.map((metric, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="card border-l-4 border-sky-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600 dark:text-gray-400 uppercase tracking-wide font-medium">
                {metric.label}
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                {metric.value}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {metric.unit}
              </p>
            </div>
            <div className="text-4xl opacity-50">{metric.icon}</div>
          </div>

          <div className="mt-4 h-1 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 0.6 }}
              className="h-full bg-gradient-to-r from-sky-500 to-blue-600"
            />
          </div>
        </motion.div>
      ))}
    </div>
  )
}
