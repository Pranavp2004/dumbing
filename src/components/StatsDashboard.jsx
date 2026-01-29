import { motion } from 'framer-motion'

export default function StatsDashboard() {
  const stats = [
    {
      id: 1,
      label: 'Total Detections',
      value: '2,847',
      change: '+12.5%',
      icon: '📊',
      color: 'from-primary-500 to-primary-600',
      trend: 'up'
    },
    {
      id: 2,
      label: 'Alert Events',
      value: '347',
      change: '+8.2%',
      icon: '⚠️',
      color: 'from-rose-500 to-rose-600',
      trend: 'up'
    },
    {
      id: 3,
      label: 'System Uptime',
      value: '99.8%',
      change: '+0.1%',
      icon: '✅',
      color: 'from-emerald-500 to-emerald-600',
      trend: 'stable'
    },
    {
      id: 4,
      label: 'Avg Response Time',
      value: '145ms',
      change: '-5.3%',
      icon: '⚡',
      color: 'from-accent-cyan to-primary-500',
      trend: 'down'
    },
    {
      id: 5,
      label: 'Accuracy Rate',
      value: '94.2%',
      change: '+2.1%',
      icon: '🎯',
      color: 'from-accent-purple to-accent-pink',
      trend: 'up'
    },
    {
      id: 6,
      label: 'Active Cameras',
      value: '12',
      change: 'All Online',
      icon: '📹',
      color: 'from-accent-amber to-rose-500',
      trend: 'stable'
    }
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      {stats.map((stat) => (
        <motion.div
          key={stat.id}
          variants={itemVariants}
          whileHover={{ scale: 1.02, y: -5 }}
          className="stat-card relative"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                {stat.label}
              </p>
              <div className="mt-3">
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                </h3>
                <p className={`text-xs font-semibold mt-2 ${
                  stat.trend === 'up' ? 'text-green-600 dark:text-green-400' :
                  stat.trend === 'down' ? 'text-red-600 dark:text-red-400' :
                  'text-gray-600 dark:text-gray-400'
                }`}>
                  {stat.trend === 'up' ? '↑ ' : stat.trend === 'down' ? '↓ ' : '→ '}
                  {stat.change}
                </p>
              </div>
            </div>
            <div className={`text-4xl opacity-40 group-hover:opacity-100 transition-opacity`}>
              {stat.icon}
            </div>
          </div>

          {/* Gradient border bottom */}
          <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${stat.color} rounded-b-2xl`} />

          {/* Progress indicator */}
          <div className="mt-4 h-1 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(parseInt(stat.value.replace(/,/g, '')) / 30, 100)}%` }}
              transition={{ duration: 1, delay: 0.3 }}
              className={`h-full bg-gradient-to-r ${stat.color}`}
            />
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}
