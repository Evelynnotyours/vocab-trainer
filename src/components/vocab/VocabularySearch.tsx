import { Search } from 'lucide-react'

interface VocabularySearchProps {
  value: string
  onChange: (value: string) => void
}

export function VocabularySearch({ value, onChange }: VocabularySearchProps) {
  return (
    <label className="relative block w-full">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-kw-green/45" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search Korean, English, or Myanmar..."
        className="w-full rounded-[1.25rem] border-0 bg-kw-soft py-3 pl-11 pr-4 font-bold text-kw-green outline-none ring-2 ring-transparent placeholder:text-kw-green/40 focus:ring-kw-lime"
      />
    </label>
  )
}
