import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ThemeProvider } from './context/ThemeContext'
import Header from './components/Header'
import StatsDashboard from './components/StatsDashboard'
import AdvancedCharts from './components/AdvancedCharts'
import AlertsManager from './components/AlertsManager'
import RealtimeStatus from './components/RealtimeStatus'
import VideoPlayer from './components/VideoPlayer'
import SnapshotGallery from './components/SnapshotGallery'

function AppContent() {
  const [activeTab, setActiveTab] = useState('dashboard')

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'analytics', label: 'Advanced Analytics', icon: '📈' },
    { id: 'alerts', label: 'Alerts Manager', icon: '🚨' },
    { id: 'video', label: 'Video Analysis', icon: '🎥' },
    { id: 'snapshots', label: 'Snapshots', icon: '📸' }
  ]

  const tabVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-light via-gray-50 to-blue-50 dark:from-neutral-dark dark:via-slate-900 dark:to-slate-800 transition-colors duration-300">
      {/* Header */}
      <Header />

      {/* Navigation Tabs */}
      <nav className="sticky top-20 z-40 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-b border-gray-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 py-4 text-sm font-semibold whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 to-accent-pink rounded-t-full"
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
              </motion.button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            variants={tabVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.4 }}
            className="space-y-8"
          >
            {/* Dashboard Tab */}
            {activeTab === 'dashboard' && (
              <div className="space-y-8">
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                    Welcome Back
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Real-time monitoring dashboard with AI-powered detection analytics
                  </p>
                </motion.div>

                {/* Real-time Status */}
                <RealtimeStatus />

                {/* Stats Dashboard */}
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                    Key Performance Indicators
                  </h3>
                  <StatsDashboard />
                </div>

                {/* Video Player */}
                <VideoPlayer />
              </div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <div className="space-y-8">
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                    Advanced Analytics
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Deep insights into detection patterns and system performance
                  </p>
                </motion.div>

                <AdvancedCharts />
              </div>
            )}

            {/* Alerts Tab */}
            {activeTab === 'alerts' && (
              <div className="space-y-8">
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                    Alert Management
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Monitor and manage all detection alerts with advanced filtering
                  </p>
                </motion.div>

                <AlertsManager />
              </div>
            )}

            {/* Video Tab */}
            {activeTab === 'video' && (
              <div className="space-y-8">
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                    Video Analysis
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Watch and analyze processed video with detection overlays
                  </p>
                </motion.div>

                <VideoPlayer />
              </div>
            )}

            {/* Snapshots Tab */}
            {activeTab === 'snapshots' && (
              <div className="space-y-8">
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                    Detection Snapshots
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Browse captured frames from all detection events
                  </p>
                </motion.div>

                <SnapshotGallery />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm mt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">Dashboard</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">Analytics</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">API</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">Documentation</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">Guides</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">About</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">Privacy</a></li>
                <li><a href="#" className="hover:text-primary-600 dark:hover:text-primary-400">Terms</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Status</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  All Systems Operational
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              © 2024 Waste Surveillance System. All rights reserved.
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Built with advanced AI technology for comprehensive monitoring
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  )
}
