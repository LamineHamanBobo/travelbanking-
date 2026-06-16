import { getDossierId } from '../pages/Dashboard.jsx'

function getClient(v) {
  return v?.client || v?.dossier?.client || {}
}

function getDestination(v) {
  return (
    v?.pays_destination ||
    v?.destination ||
    v?.dossier?.pays_destination ||
    '—'
  )
}

function getJours(v) {
  const j =
    v?.jours_restants ??
    v?.dossier?.jours_restants ??
    v?.jours ??
    null
  return j
}

export default function VoyageList({ voyages, selectedId, onSelect, loading }) {
  return (
    <div>
      <div className="px-4 py-3 border-b border-gray-100 sticky top-0 bg-white z-10">
        <h2 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
          Dossiers à traiter
          <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 text-xs font-semibold text-white bg-navy rounded-full">
            {voyages.length}
          </span>
        </h2>
      </div>

      {loading && voyages.length === 0 && (
        <div className="p-4 text-sm text-gray-400">Chargement…</div>
      )}

      {!loading && voyages.length === 0 && (
        <div className="p-4 text-sm text-gray-400">Aucun dossier.</div>
      )}

      <ul>
        {voyages.map((v) => {
          const id = getDossierId(v)
          const client = getClient(v)
          const jours = getJours(v)
          const urgent = jours != null && jours < 7
          const active = id === selectedId
          return (
            <li key={id ?? Math.random()}>
              <button
                onClick={() => onSelect(id)}
                className={`w-full text-left px-4 py-3 border-b border-gray-100 transition hover:bg-gray-50 ${
                  active ? 'bg-gray-50 border-l-4 border-l-navy pl-3' : 'border-l-4 border-l-transparent'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {client?.nom || ''} {client?.prenom || ''}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {getDestination(v)}
                    </p>
                  </div>
                  {jours != null && (
                    <span
                      className="shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: urgent ? '#FCEBEB' : '#FAEEDA',
                        color: urgent ? '#E24B4A' : '#EF9F27',
                      }}
                    >
                      J+{jours}
                    </span>
                  )}
                </div>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
