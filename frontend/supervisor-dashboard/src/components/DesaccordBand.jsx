function pct(v) {
  if (v === undefined || v === null) return '—'
  const n = typeof v === 'number' ? v : parseFloat(v)
  if (Number.isNaN(n)) return '—'
  return `${n}%`
}

function Metric({ label, value, formula }) {
  return (
    <div className="flex-1 px-6 py-1 text-center">
      <p className="text-sm text-ecopurple font-medium">{label}</p>
      <p className="text-3xl font-bold text-navy mt-1">{value}</p>
      <p className="text-xs text-gray-500 mt-1">{formula}</p>
    </div>
  )
}

export default function DesaccordBand({ data }) {
  const d = data || {}
  return (
    <div className="bg-ecopurplebg rounded-2xl p-6">
      <p className="text-sm font-semibold text-ecopurple mb-3">
        Taux de désaccord agent / IA
      </p>
      <div className="flex flex-col sm:flex-row items-stretch divide-y sm:divide-y-0 sm:divide-x divide-ecopurple/25">
        <Metric
          label="Désaccord global"
          value={pct(d.taux_global)}
          formula="(rejet pur + correction) / dossiers traités"
        />
        <Metric
          label="Rejet pur agent"
          value={pct(d.rejet_pur)}
          formula="Dossiers validés IA puis rejetés par l'agent"
        />
        <Metric
          label="Correction partielle"
          value={pct(d.correction_partielle)}
          formula="Dossiers corrigés avant validation"
        />
      </div>
    </div>
  )
}
