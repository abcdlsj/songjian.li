import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from './Icons'

interface LightboxProps {
  images: { src: string; caption: string }[]
  activeIndex: number | null
  onClose: () => void
  onChange: (nextIndex: number) => void
}

export function Lightbox({ images, activeIndex, onClose, onChange }: LightboxProps) {
  const open = activeIndex !== null && images[activeIndex] !== undefined

  useEffect(() => {
    if (!open || activeIndex === null) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' && images.length > 1) {
        onChange((activeIndex! + 1) % images.length)
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        onChange((activeIndex! - 1 + images.length) % images.length)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, activeIndex, images.length, onClose, onChange])

  return (
    <AnimatePresence>
      {open && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/88 p-4 backdrop-blur-md sm:p-10"
        >
          <button
            type="button"
            data-kubai-trigger
            onClick={onClose}
            aria-label="Close"
            className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/90 transition-colors hover:bg-white/20 cursor-pointer"
          >
            <X size={20} strokeWidth={1.8} trigger="parent" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                data-kubai-trigger
                onClick={(e) => {
                  e.stopPropagation()
                  onChange((activeIndex - 1 + images.length) % images.length)
                }}
                aria-label="Previous screenshot"
                className="absolute left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/90 transition-colors hover:bg-white/20 sm:left-6 cursor-pointer"
              >
                <ChevronLeft size={20} strokeWidth={1.8} trigger="parent" />
              </button>
              <button
                type="button"
                data-kubai-trigger
                onClick={(e) => {
                  e.stopPropagation()
                  onChange((activeIndex + 1) % images.length)
                }}
                aria-label="Next screenshot"
                className="absolute right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/90 transition-colors hover:bg-white/20 sm:right-6 cursor-pointer"
              >
                <ChevronRight size={20} strokeWidth={1.8} trigger="parent" />
              </button>
            </>
          )}

          <motion.img
            key={images[activeIndex].src}
            src={images[activeIndex].src}
            alt={images[activeIndex].caption}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />

          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-4 flex items-center gap-3 text-[13px] text-white/75"
          >
            <span>{images[activeIndex].caption}</span>
            {images.length > 1 && (
              <span className="font-mono-tabular text-[11px] text-white/45">
                {activeIndex + 1} / {images.length}
              </span>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
