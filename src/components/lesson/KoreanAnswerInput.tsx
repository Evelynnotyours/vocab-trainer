import { RotateCcw } from 'lucide-react'
import { useRef } from 'react'

interface KoreanAnswerInputProps {
  value: string
  onChange: (value: string) => void
  onCheck: () => void
  onRetry: () => void
  disabled?: boolean
  placeholder?: string
}

export function KoreanAnswerInput({
  value,
  onChange,
  onCheck,
  onRetry,
  disabled = false,
  placeholder = 'Type your answer in Korean...',
}: KoreanAnswerInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleRetry = () => {
    onRetry()
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  return (
    <div className="mx-auto w-full max-w-xl px-4">
      <label htmlFor="korean-answer" className="sr-only">
        Korean answer
      </label>
      <input
        ref={inputRef}
        id="korean-answer"
        type="text"
        lang="ko"
        inputMode="text"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !disabled && value.trim()) {
            e.preventDefault()
            onCheck()
          }
        }}
        className="w-full rounded-[1.75rem] border-0 bg-kw-soft px-5 py-4 text-center text-2xl font-black text-kw-green outline-none ring-2 ring-transparent transition placeholder:font-bold placeholder:text-kw-green/35 focus:ring-kw-lime disabled:opacity-60"
      />

      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={handleRetry}
          disabled={disabled && !value}
          className="kw-btn-secondary flex items-center justify-center gap-2 px-5 py-3 disabled:opacity-50"
        >
          <RotateCcw className="h-4 w-4" />
          Retry
        </button>
        <button
          type="button"
          onClick={onCheck}
          disabled={disabled || !value.trim()}
          className="kw-btn-primary flex-1 px-5 py-3 text-lg"
        >
          Check Answer
        </button>
      </div>
    </div>
  )
}
