function sumField(arr, keys) {
  return (Array.isArray(arr) ? arr : []).reduce((acc, row) => {
    const r = row || {}
    for (const k of keys) {
      if (r[k] !== undefined && r[k] !== null) return acc + (Number(r[k]) || 0)
    }
    return acc
  }, 0)
}

function Bar({ label, value, total, color, bg }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-700">{label}</span>
        <span className="font-semibold text-navy">
          {value} <span className="text-gray-400 font-normal">({pct}%)</span>
        </span>
      </div>
      <div className={`w-full h-2.5 rounded-full ${bg}`}>
        <div className="h-2.5 rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}

export default function RepartitionBars({ activite, kpis, taux }) {
  const k = kpis || {}
  const valides = k.apurements_valides ?? sumField(activite, ['valides', 'valide', 'validés'])
  const rejetesIa = k.rejetes_ia ?? sumField(activite, ['rejetes_ia', 'rejets_ia'])
  const rejetesAgent = k.rejetes_agent ?? sumField(activite, ['rejetes_agent', 'rejets_agent'])
  const corriges = sumField(activite, ['corriges', 'corrigés', 'corrections'])
  const critiques = k.dossiers_critiques_j37 ?? 0

  const total = valides + rejetesIa + rejetesAgent + corriges + critiques

  const scoreIa = k.score_ia_moyen ?? k.average_ia_score ?? taux?.score_ia_moyen ?? 87
  const tempsTraitement =
    k.temps_traitement_moyen ?? k.average_processing_time ?? taux?.temps_traitement_moyen ?? '2.4 min'

  return (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <p className="text-sm font-semibold text-navy mb-4">Répartition des dossiers</p>
      <div className="space-y-3">
        <Bar label="Apurements validés" value={valides} total={total} color="#1D9E75" bg="bg-ecogreenbg" />
        <Bar label="Rejetés pré-apurement IA" value={rejetesIa} total={total} color="#EF9F27" bg="bg-ecoorangebg" />
        <Bar label="Rejetés par l'agent" value={rejetesAgent} total={total} color="#E24B4A" bg="bg-ecoredbg" />
        <Bar label="Corrigés" value={corriges} total={total} color="#534AB7" bg="bg-ecopurplebg" />
        <Bar label="Dossiers critiques J+37" value={critiques} total={total} color="#002F6C" bg="bg-gray-100" />
      </div>

      <div className="grid grid-cols-2 gap-3 mt-6">
        <div className="bg-ecobg rounded-xl p-3 text-center">
          <p className="text-xs text-gray-500">Score IA moyen</p>
          <p className="text-2xl font-bold text-turquoise mt-1">
            {typeof scoreIa === 'number' ? `${scoreIa}%` : scoreIa}
          </p>
        </div>
        <div className="bg-ecobg rounded-xl p-3 text-center">
          <p className="text-xs text-gray-500">Temps de traitement moyen</p>
          <p className="text-2xl font-bold text-navy mt-1">{tempsTraitement}</p>
        </div>
      </div>
    </div>
  )
}
