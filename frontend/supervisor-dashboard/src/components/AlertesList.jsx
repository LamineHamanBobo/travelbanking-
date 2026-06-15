function joursOf(a) {
  const v = a?.jours_restants ?? a?.jours ?? a?.days_remaining ?? a?.delai
  const n = Number(v)
  return Number.isNaN(n) ? Infinity : n
}

function dotColor(jours) {
  if (jours < 3) return 'bg-ecored'
  if (jours < 7) return 'bg-ecoorange'
  return 'bg-gray-400'
}

export default function AlertesList({ data }) {
  const alertes = (Array.isArray(data) ? data : [])
    .slice()
    .sort((a, b) => joursOf(a) - joursOf(b))

  return (
    <div className="bg-white rounded-2xl shadow-sm p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-semibold text-navy">Alertes échéances</p>
        <span className="text-xs bg-ecoredbg text-ecored px-2 py-0.5 rounded-full">
          {alertes.length} alerte{alertes.length > 1 ? 's' : ''}
        </span>
      </div>

      {alertes.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-gray-400 text-sm py-8">
          Aucune alerte en cours
        </div>
      ) : (
        <ul className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {alertes.map((a, i) => {
            const jours = joursOf(a)
            const client =
              a?.client || a?.client_nom || a?.nom_client || a?.nom || 'Client inconnu'
            const destination = a?.destination || a?.pays || a?.ville || '—'
            return (
              <li
                key={a?.id ?? a?.dossier_id ?? i}
                className="flex items-center gap-3 p-3 rounded-xl bg-ecobg"
              >
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotColor(jours)}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-navy truncate">{client}</p>
                  <p className="text-xs text-gray-500 truncate">{destination}</p>
                </div>
                <div className="text-right shrink-0">
                  <p
                    className={`text-sm font-semibold ${
                      jours < 3 ? 'text-ecored' : jours < 7 ? 'text-ecoorange' : 'text-gray-600'
                    }`}
                  >
                    {Number.isFinite(jours) ? `J-${jours}` : '—'}
                  </p>
                  <p className="text-[11px] text-gray-400">jours restants</p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
