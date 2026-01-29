import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  LineChart, Line,
  AreaChart, Area,
  BarChart, Bar,
  ComposedChart, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ScatterChart, Scatter, Cell
} from 'recharts'

export default function AdvancedCharts() {
  const [activeMetric, setActiveMetric] = useState('confidence')

  // Advanced timeline data
  const timelineData = Array.from({ length: 48 }, (_, i) => ({
    time: `${String(Math.floor(i / 2)).padStart(2, '0')}:${String((i % 2) * 30).padStart(2, '0')}`,
    confidence: 60 + Math.random() * 40,
    detections: Math.floor(Math.random() * 15),
    alerts: Math.floor(Math.random() * 5),
    processing: 50 + Math.random() * 50,
  }))

  // Distribution data
  const distributionData = [
    { name: 'Dropping Garbage', value: 245, percentage: 35 },
    { name: 'Person Loitering', value: 180, percentage: 26 },
    { name: 'Unusual Activity', value: 140, percentage: 20 },
    { name: 'Normal Activity', value: 135, percentage: 19 },
  ]

  // Heatmap data for time-of-day analysis
  const heatmapData = Array.from({ length: 24 }, (_, hour) => ({
    hour: `${String(hour).padStart(2, '0')}:00`,
    activity: Math.floor(Math.random() * 100),
    confidence: 60 + Math.random() * 40,
  }))

  // Performance metrics
  const performanceData = [
    { metric: 'Detection Accuracy', score: 94.2, benchmark: 90 },
    { metric: 'Alert Response', score: 87.5, benchmark: 85 },
    { metric: 'Processing Speed', score: 92.1, benchmark: 88 },
    { metric: 'False Positives', score: 96.3, benchmark: 95 },
  ]

  const COLORS = ['#0EA5E9', '#A855F7', '#EC4899', '#10B981']

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="space-y-8"
    >
      {/* Main Timeline Chart */}
      <div className="card">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
              Real-Time Detection Timeline
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Live analysis of detection confidence and alert frequency over time
            </p>
          </div>
          <div className="flex gap-2">
            {['confidence', 'detections', 'alerts'].map((metric) => (
              <button
                key={metric}
                onClick={() => setActiveMetric(metric)}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  activeMetric === metric
                    ? 'bg-primary-500 text-white shadow-lg'
                    : 'bg-gray-100 dark:bg-slate-700/50 text-gray-700 dark:text-gray-300'
                }`}
              >
                {metric.charAt(0).toUpperCase() + metric.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={timelineData}>
            <defs>
              <linearGradient id="gradientArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#E5E7EB" 
              dark="#334155"
              className="dark:stroke-slate-700"
            />
            <XAxis 
              dataKey="time" 
              stroke="#6B7280"
              className="dark:stroke-gray-400"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="#6B7280"
              className="dark:stroke-gray-400"
              style={{ fontSize: '12px' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #E5E7EB',
                borderRadius: '12px',
                boxShadow: '0 10px 15px rgba(0,0,0,0.1)',
              }}
              className="dark:bg-slate-800 dark:border-slate-700"
              formatter={(value) => value.toFixed(2)}
            />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="line"
            />
            <Area
              type="monotone"
              dataKey={activeMetric === 'confidence' ? 'confidence' : activeMetric === 'detections' ? 'detections' : 'alerts'}
              stroke="#0EA5E9"
              fill="url(#gradientArea)"
              name={activeMetric.charAt(0).toUpperCase() + activeMetric.slice(1)}
              strokeWidth={3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Two-column layout for smaller charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Distribution */}
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            Action Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={distributionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:stroke-slate-700"/>
              <XAxis 
                dataKey="name" 
                stroke="#6B7280"
                className="dark:stroke-gray-400"
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                stroke="#6B7280"
                className="dark:stroke-gray-400"
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                }}
                className="dark:bg-slate-800"
              />
              <Bar dataKey="value" fill="#A855F7" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Performance Metrics */}
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            Performance Metrics
          </h3>
          <div className="space-y-4">
            {performanceData.map((metric, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="space-y-2"
              >
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {metric.metric}
                  </span>
                  <span className="text-sm font-bold text-primary-500">
                    {metric.score.toFixed(1)}%
                  </span>
                </div>
                <div className="relative h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metric.score}%` }}
                    transition={{ duration: 1, delay: 0.3 + index * 0.1 }}
                    className="absolute h-full bg-gradient-to-r from-accent-cyan to-accent-emerald rounded-full"
                  />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Benchmark: {metric.benchmark}%
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Hourly Activity Heatmap */}
      <div className="card">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
          24-Hour Activity Pattern
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <ComposedChart data={heatmapData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:stroke-slate-700"/>
            <XAxis 
              dataKey="hour" 
              stroke="#6B7280"
              className="dark:stroke-gray-400"
              tick={{ fontSize: 11 }}
            />
            <YAxis 
              stroke="#6B7280"
              className="dark:stroke-gray-400"
              tick={{ fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
              }}
              className="dark:bg-slate-800"
            />
            <Bar dataKey="activity" fill="#EC4899" radius={[4, 4, 0, 0]} />
            <Line 
              type="monotone" 
              dataKey="confidence" 
              stroke="#0EA5E9" 
              strokeWidth={2}
              yAxisId="right"
            />
            <YAxis yAxisId="right" orientation="right" stroke="#0EA5E9" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Statistical Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Peak Activity', value: '14:30 - 16:45', icon: '📊' },
          { label: 'Avg Confidence', value: '87.5%', icon: '🎯' },
          { label: 'Total Events', value: '2,847', icon: '📈' },
          { label: 'Alert Rate', value: '12.3%', icon: '⚠️' },
        ].map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="stat-card border-l-4 border-primary-500"
          >
            <p className="text-3xl mb-2">{stat.icon}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {stat.label}
            </p>
            <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">
              {stat.value}
            </p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
