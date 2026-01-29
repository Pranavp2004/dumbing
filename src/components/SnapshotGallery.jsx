import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function SnapshotGallery() {
  const [selectedImage, setSelectedImage] = useState(null)
  
  // Sample snapshots - in production, these would be loaded from the snapshots directory
  const snapshots = Array.from({ length: 8 }, (_, i) => ({
    id: i + 1,
    path: `/snapshots/frame_${i + 1}.jpg`,
    timestamp: `00:${String(i * 15).padStart(2, '0')}`,
    action: i % 3 === 0 ? 'Dropping Garbage' : 'Person Detected'
  }))

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="card"
    >
      <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-100">
        Detection Snapshots
      </h2>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {snapshots.map((snapshot, index) => (
          <motion.div
            key={snapshot.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.05 }}
            onClick={() => setSelectedImage(snapshot)}
            className="relative group cursor-pointer rounded-lg overflow-hidden bg-gray-200 dark:bg-slate-700 aspect-video"
          >
            <div className="w-full h-full flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-400 dark:text-slate-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
              </svg>
            </div>
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="text-white font-medium text-sm">{snapshot.timestamp}</p>
                <p className="text-gray-300 text-xs">{snapshot.action}</p>
              </div>
            </div>
            
            {snapshot.action === 'Dropping Garbage' && (
              <div className="absolute top-2 right-2">
                <span className="px-2 py-1 bg-danger-light text-white text-xs font-bold rounded">
                  ALERT
                </span>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full bg-white dark:bg-slate-800 rounded-lg overflow-hidden"
            >
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 text-white bg-black/50 hover:bg-black/70 rounded-full p-2 z-10"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              
              <div className="aspect-video bg-gray-200 dark:bg-slate-700 flex items-center justify-center">
                <svg className="w-24 h-24 text-gray-400 dark:text-slate-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                </svg>
              </div>
              
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                  Frame {selectedImage.id}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mt-2">
                  Timestamp: {selectedImage.timestamp}
                </p>
                <p className="text-gray-600 dark:text-gray-300">
                  Action: {selectedImage.action}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
