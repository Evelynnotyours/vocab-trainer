import { motion } from 'framer-motion'

interface VocabularyPromptProps {
  english: string
  myanmar: string
  category?: string
  heading?: string
}

export function VocabularyPrompt({
  english,
  myanmar,
  category,
  heading = 'Translate the words',
}: VocabularyPromptProps) {
  return (
    <div className="mx-auto w-full max-w-xl px-4 text-center">
      <h1 className="mb-6 text-2xl font-black tracking-tight text-kw-soft sm:text-3xl">
        {heading}
      </h1>

      <motion.div
        key={`${english}-${myanmar}`}
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28 }}
        className="kw-card-orange px-6 py-10 sm:px-10 sm:py-14"
      >
        {category && (
          <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.16em] text-kw-green/55">
            Hint · {category}
          </p>
        )}
        <p className="text-3xl font-black tracking-tight text-kw-green sm:text-5xl">
          {english}
        </p>
        <p className="mt-4 text-lg font-extrabold text-kw-green/75 sm:text-xl">
          {myanmar}
        </p>
      </motion.div>
    </div>
  )
}
