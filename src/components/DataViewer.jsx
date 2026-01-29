import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useTheme } from '../context/ThemeContext'

export default function DataViewer() {
  const { theme } = useTheme()
  const [detections, setDetections] = useState([])
  const [stats, setStats] = useState({
    total: 0,
    alerts: 0,
    avgConfidence: 0
  })

  useEffect(() => {
    // Sample data - in production, this would be loaded from detections.csv
    const sampleData = Array.from({ length: 20 }, (_, i) => ({
      frame: i * 30,
      time: (i * 2).toFixed(2),
      action: i % 4 === 0 ? 'Dropping Garbage' : 'Person Walking',
      confidence: (0.7 + Math.random() * 0.3).toFixed(2)
    }))
    
    setDetections(sampleData)
    setStats({
      total: sampleData.length,
      alerts: sampleData.filter(d => d.action === 'Dropping Garbage').length,
      avgConfidence: (sampleData.reduce((acc, d) => acc + parseFloat(d.confidence), 0) / sampleData.length).toFixed(2)
    })
  }, [])

  const chartData = detections.map(d => ({
    time: d.time,
    confidence: parseFloat(d.confidence) * 100,
    isAlert: d.action === 'Dropping Garbage' ? 100 : 0
  }))

  const actionCounts = detections.reduce((acc, d) => {
    acc[d.action] = (acc[d.action] || 0) + 1
    return acc
  }, {})

  const barData = Object.entries(actionCounts).map(([action, count]) => ({
    action: action.split(' ').slice(0, 2).join(' '),
    count
  }))

  const isDark = theme === 'dark'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="space-y-6"
    >
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white"
        >
          <h3 className="text-sm font-medium opacity-90">Total Detections</h3>
          <p className="text-3xl font-bold mt-2">{stats.total}</p>
        </motion.div>
        
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="card bg-gradient-to-br from-red-500 to-red-600 text-white"
        >
          <h3 className="text-sm font-medium opacity-90">Alert Events</h3>
          <p className="text-3xl font-bold mt-2">{stats.alerts}</p>
        </motion.div>
        
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="card bg-gradient-to-br from-green-500 to-green-600 text-white"
        >
          <h3 className="text-sm font-medium opacity-90">Avg Confidence</h3>
          <p className="text-3xl font-bold mt-2">{(stats.avgConfidence * 100).toFixed(0)}%</p>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
            Detection Timeline
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#E5E7EB'} />
              <XAxis 
                dataKey="time" 
                stroke={isDark ? '#9CA3AF' : '#6B7280'}
                label={{ value: 'Time (s)', position: 'insideBottom', offset: -5 }}
              />
              <YAxis stroke={isDark ? '#9CA3AF' : '#6B7280'} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                  border: `1px solid ${isDark ? '#334155' : '#E5E7EB'}`,
                  borderRadius: '8px',
                  color: isDark ? '#F8FAFC' : '#1F2937'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="confidence" 
                stroke="#3B82F6" 
                strokeWidth={2}
                name="Confidence %"
                dot={{ fill: '#3B82F6', r: 3 }}
              />
              <Line 
                type="stepAfter" 
                dataKey="isAlert" 
                stroke="#EF4444" 
                strokeWidth={2}
                name="Alert"
                dot={{ fill: '#EF4444', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
            Action Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#E5E7EB'} />
              <XAxis 
                dataKey="action" 
                stroke={isDark ? '#9CA3AF' : '#6B7280'}
              />
              <YAxis stroke={isDark ? '#9CA3AF' : '#6B7280'} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                  border: `1px solid ${isDark ? '#334155' : '#E5E7EB'}`,
                  borderRadius: '8px',
                  color: isDark ? '#F8FAFC' : '#1F2937'
                }}
              />
              <Legend />
              <Bar dataKey="count" fill="#22C55E" name="Count" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data Table */}
      <div className="card">
        <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
          Detection Records
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100 dark:bg-slate-700">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-200">Frame</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-200">Time (s)</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-200">Action</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-200">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {detections.slice(0, 10).map((detection, index) => (
                <motion.tr
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="hover:bg-gray-50 dark:hover:bg-slate-700/50"
                >
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{detection.frame}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{detection.time}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      detection.action === 'Dropping Garbage'
                        ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                        : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                    }`}>
                      {detection.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                    {(detection.confidence * 100).toFixed(0)}%
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="mt-4 flex justify-between items-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Showing 10 of {detections.length} records
          </p>
          <button className="btn-primary text-sm">
            Download Full CSV
          </button>
        </div>
      </div>
    </motion.div>
  )
}
