import '../styles/beranda.css'

export default function CategoryTabs({ categories, active, onChange }) {
  return (
    <div className="tabs" role="group" aria-label="Filter kategori">
      {categories.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={active === c}
          className={'tab' + (active === c ? ' tab--active' : '')}
          onClick={() => onChange(c)}
        >
          {c}
        </button>
      ))}
    </div>
  )
}
