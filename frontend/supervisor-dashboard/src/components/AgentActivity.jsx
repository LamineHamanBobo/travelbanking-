import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

function normalizeAgents(taux) {
  const raw = taux?.desaccord_par_agent || taux?.agents || []
  if (!Array.isArray(raw)) return []
  return raw.map((a, i) => {
    const r = a || {}
    return {
      nom: r.nom || r.agent || r.name || r.agent_nom || `Agent ${i + 1}`,
      volume: Number(r.volume ?? r.dossiers ?? r.dossiers_traites ?? r.total ?? 0) || 0,
      desaccord: Number(r.desaccord ?? r.taux_desaccord ?? r.desaccord_taux ?? 0) || 0,
    }
  })
}

export default function AgentActivity({ taux }) {
  const agents = normalizeAgents(taux)
  const delaiMoyen = taux?.delai_moyen_agent ?? taux?.delai_moyen ?? '1.8 j'
  const tauxConfirmationIa =
    taux?.taux_confirmation_ia ?? taux?.confirmation_ia ?? taux?.ia_confirmation_rate ?? 78

  return (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <p className="text-sm font-semibold text-navy mb-4">Activité par agent</p>

      {agents.length === 0 ? (
        <div className="h-40 flex items-center justify-center text-gray-400 text-sm">
          Aucune donnée par agent disponible
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <p className="text-xs text-gray-500 mb-1">Volume traité par agent</p>
            <ResponsiveContainer width="100%" height={Math.max(120, agents.length * 34)}>
              <BarChart data={agents} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eee" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="nom" tick={{ fontSize: 11 }} width={90} />
                <Tooltip />
                <Bar dataKey="volume" name="Volume" fill="#002F6C" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div>
            <p className="text-xs text-gray-500 mb-1">Taux de désaccord par agent</p>
            <ResponsiveContainer width="100%" height={Math.max(120, agents.length * 34)}>
              <BarChart data={agents} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eee" />
                <XAxis type="number" tick={{ fontSize: 10 }} unit="%" />
                <YAxis type="category" dataKey="nom" tick={{ fontSize: 11 }} width={90} />
                <Tooltip formatter={(v) => `${v}%`} />
                <Bar dataKey="desaccord" name="Désaccord" radius={[0, 4, 4, 0]} barSize={16}>
                  {agents.map((_, i) => (
                    <Cell key={i} fill="#534AB7" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 mt-5">
        <div className="bg-ecobg rounded-xl p-3 text-center">
          <p className="text-xs text-gray-500">Délai moyen agent</p>
          <p className="text-2xl font-bold text-navy mt-1">
            {typeof delaiMoyen === 'number' ? `${delaiMoyen} j` : delaiMoyen}
          </p>
        </div>
        <div className="bg-ecobg rounded-xl p-3 text-center">
          <p className="text-xs text-gray-500">Taux de confirmation IA</p>
          <p className="text-2xl font-bold text-turquoise mt-1">
            {typeof tauxConfirmationIa === 'number' ? `${tauxConfirmationIa}%` : tauxConfirmationIa}
          </p>
        </div>
      </div>
    </div>
  )
}
