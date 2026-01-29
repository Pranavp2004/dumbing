import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function AlertsManager() {
  const [filters, setFilters] = useState({
    search: '',
    severity: 'all',
    status: 'all',
    dateRange: 'today'
  })

  const [alerts, setAlerts] = useState([
    {
      id: 1,
      timestamp: '2024-01-29 14:32:45',
      camera: 'Entrance Gate A',
      action: 'Dropping Garbage',
      severity: 'high',
      status: 'active',
      confidence: 98.5,
      duration: '2.3s'
    },
    {
      id: 2,
      timestamp: '2024-01-29 14:28:12',
      camera: 'Side Corridor',
      action: 'Unusual Activity',
      severity: 'medium',
      status: 'resolved',
      confidence: 76.2,
      duration: '5.1s'
    },
    {
      id: 3,
      timestamp: '2024-01-29 14:15:33',
      camera: 'Loading Dock',
      action: 'Dropping Garbage',
      severity: 'high',
      status: 'active',
      confidence: 94.8,
      duration: '1.8s'
    },
    {
      id: 4,
      timestamp: '2024-01-29 14:05:22',
      camera: 'Parking Area',
      action: 'Person Loitering',
      severity: 'low',
      status: 'resolved',
      confidence: 82.3,
      duration: '45.2s'
    },
  ])

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high':
        return 'badge-danger'
      case 'medium':
        return 'badge-warning'
      case 'low':
        return 'badge-info'
      default:
        return 'badge-info'
    }
  }

  const getStatusColor = (status) => {
    return status === 'active' ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300' :
           'bg-gray-100 dark:bg-slate-700/30 text-gray-700 dark:text-gray-300'
  }

  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = alert.action.toLowerCase().includes(filters.search.toLowerCase()) ||
                          alert.camera.toLowerCase().includes(filters.search.toLowerCase())
    const matchesSeverity = filters.severity === 'all' || alert.severity === filters.severity
    const matchesStatus = filters.status === 'all' || alert.status === filters.status
    return matchesSearch && matchesSeverity && matchesStatus
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="space-y-6"
    >
      {/* Filters Bar */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Search
            </label>
            <input
              type="text"
              placeholder="Camera or action..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input-field"
            />
          </div>

          {/* Severity Filter */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Severity
            </label>
            <select
              value={filters.severity}
              onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
              className="input-field"
            >
              <option value="all">All Levels</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="input-field"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Time Period
            </label>
            <select
              value={filters.dateRange}
              onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
              className="input-field"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="all">All Time</option>
            </select>
          </div>
        </div>
      </div>

      {/* Alerts Summary */}
      <div className="grid grid-cols-3 gap-4">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="stat-card text-center border-l-4 border-rose-500"
        >
          <p className="text-sm text-gray-600 dark:text-gray-400 uppercase tracking-wide">Active Alerts</p>
          <p className="text-3xl font-bold text-rose-600 dark:text-rose-400 mt-2">
            {filteredAlerts.filter(a => a.status === 'active').length}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="stat-card text-center border-l-4 border-amber-500"
        >
          <p className="text-sm text-gray-600 dark:text-gray-400 uppercase tracking-wide">Today's Total</p>
          <p className="text-3xl font-bold text-amber-600 dark:text-amber-400 mt-2">
            {filteredAlerts.length}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="stat-card text-center border-l-4 border-primary-500"
        >
          <p className="text-sm text-gray-600 dark:text-gray-400 uppercase tracking-wide">Avg Confidence</p>
          <p className="text-3xl font-bold text-primary-600 dark:text-primary-400 mt-2">
            {(filteredAlerts.reduce((sum, a) => sum + a.confidence, 0) / filteredAlerts.length || 0).toFixed(1)}%
          </p>
        </motion.div>
      </div>

      {/* Alerts Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-slate-700">
                <th className="table-head">Timestamp</th>
                <th className="table-head">Camera</th>
                <th className="table-head">Action</th>
                <th className="table-head">Severity</th>
                <th className="table-head">Confidence</th>
                <th className="table-head">Duration</th>
                <th className="table-head">Status</th>
                <th className="table-head">Action</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filteredAlerts.length > 0 ? (
                  filteredAlerts.map((alert, index) => (
                    <motion.tr
                      key={alert.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ delay: index * 0.05 }}
                      className="table-row-hover"
                    >
                      <td className="table-cell">
                        <span className="text-xs font-mono text-gray-700 dark:text-gray-300">
                          {alert.timestamp}
                        </span>
                      </td>
                      <td className="table-cell font-medium text-gray-900 dark:text-gray-100">
                        {alert.camera}
                      </td>
                      <td className="table-cell">
                        <span className="text-gray-700 dark:text-gray-300">
                          {alert.action}
                        </span>
                      </td>
                      <td className="table-cell">
                        <span className={`badge ${getSeverityColor(alert.severity)}`}>
                          {alert.severity.charAt(0).toUpperCase() + alert.severity.slice(1)}
                        </span>
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-primary-500 to-accent-cyan"
                              style={{ width: `${alert.confidence}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                            {alert.confidence}%
                          </span>
                        </div>
                      </td>
                      <td className="table-cell text-gray-700 dark:text-gray-300">
                        {alert.duration}
                      </td>
                      <td className="table-cell">
                        <span className={`badge ${getStatusColor(alert.status)}`}>
                          {alert.status.charAt(0).toUpperCase() + alert.status.slice(1)}
                        </span>
                      </td>
                      <td className="table-cell">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
                        >
                          View
                        </motion.button>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="table-cell text-center text-gray-500 dark:text-gray-400">
                      No alerts found matching your filters
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* Export and Actions */}
      <div className="flex gap-3 justify-end">
        <button className="btn-secondary">
          📥 Export CSV
        </button>
        <button className="btn-primary">
          🔔 Configure Alerts
        </button>
      </div>
    </motion.div>
  )
}
