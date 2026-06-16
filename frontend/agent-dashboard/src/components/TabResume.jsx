function getClient(v) {
  return v?.client || v?.dossier?.client || {}
}
function getDestination(v) {
  return v?.pays_destination || v?.destination || v?.dossier?.pays_destination || '—'
}
function getScore(v) {
  return v?.score_ia ?? v?.dossier?.score_ia ?? v?.score ?? null
}
function getPreCleared(v) {
  const arr = v?.txns_pre_apurees || v?.dossier?.txns_pre_apurees || v?.txnsPreApurees || []
  return Array.isArray(arr) ? arr : []
}
function getDeadline(v) {
  return v?.deadline_j37 || v?.dossier?.deadline_j37 || v?.deadline || null
}
function getTotal(v) {
  const t = v?.total ?? v?.total_amount ?? v?.montant_total ?? v?.dossier?.total ?? null
  return t
}
function getPeriod(v) {
  const start = v?.date_depart || v?.periode_debut || v?.dossier?.date_depart
  const end = v?.date_retour || v?.periode_fin || v?.dossier?.date_retour
  if (start || end) return `${start || '?'} → ${end || '?'}`
  return v?.periode || '—'
}

function fmtAmount(v) {
  const total = getTotal(v)
  if (total == null) return '—'
  const num = Number(total)
  if (Number.isNaN(num)) return String(total)
  return `EUR ${num.toFixed(2)}`
}

function Cell({ label, value }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4">
      <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">{label}</p>
      <p className="text-sm font-semibold text-gray-900">{value}</p>
    </div>
  )
}

export default function TabResume({ voyage }) {
  const client = getClient(voyage)
  const score = getScore(voyage)
  const preCleared = getPreCleared(voyage)
  const deadline = getDeadline(voyage)

  return (
    <div className="space-y-4">
      {/* Purple band */}
      <div
        className="rounded-xl p-4 flex items-center justify-between"
        style={{ backgroundColor: '#EEEDFE' }}
      >
        <div>
          <p className="text-sm font-semibold" style={{ color: '#534AB7' }}>
            Analyse IA
          </p>
          <p className="text-xs text-gray-600 mt-0.5">
            {preCleared.length} transaction{preCleared.length > 1 ? 's' : ''} pré-apurée
            {preCleared.length > 1 ? 's' : ''} par l'IA
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Score IA</p>
          <p className="text-2xl font-bold" style={{ color: '#534AB7' }}>
            {score != null ? score : '—'}
          </p>
        </div>
      </div>

      {/* Green band */}
      <div
        className="rounded-xl p-4 flex items-center gap-3"
        style={{ backgroundColor: '#E1F5EE' }}
      >
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0"
          style={{ backgroundColor: '#1D9E75' }}
        >
          ✓
        </div>
        <div>
          <p className="text-sm font-semibold" style={{ color: '#1D9E75' }}>
            Échéance d'apurement (J+37)
          </p>
          <p className="text-xs text-gray-600 mt-0.5">
            {deadline ? `Date limite : ${deadline}` : 'Échéance J+37 applicable'}
          </p>
        </div>
      </div>

      {/* 2x2 grid */}
      <div className="grid grid-cols-2 gap-3">
        <Cell
          label="Client"
          value={`${client?.nom || ''} ${client?.prenom || ''}`.trim() || '—'}
        />
        <Cell label="Destination" value={getDestination(voyage)} />
        <Cell label="Période" value={getPeriod(voyage)} />
        <Cell label="Montant total" value={fmtAmount(voyage)} />
      </div>
    </div>
  )
}
