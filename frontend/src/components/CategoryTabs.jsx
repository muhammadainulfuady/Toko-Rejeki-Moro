export default function CategoryTabs({ categories, active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2.5 sm:gap-3 my-7 sm:my-8" role="group" aria-label="Filter kategori">
      {categories.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={active === c}
          className={`h-11 px-5 rounded-full font-semibold text-sm transition-all cursor-pointer ${
            active === c
              ? 'bg-red text-white border-transparent shadow-sm'
              : 'border border-peach bg-white text-ink hover:bg-[#faf1ec]'
          }`}
          onClick={() => onChange(c)}
        >
          {c}
        </button>
      ))}
    </div>
  )
}
