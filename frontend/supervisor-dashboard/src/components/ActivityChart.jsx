import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

const COLORS = {
  valides: '#1D9E75',
  rejetes_ia: '#EF9F27',
  rejetes_agent: '#E24B4A',
  corriges: '#534AB7',
}

function normalize(data) {
  const arr = Array.isArray(data) ? data : []
  return arr.map((row, i) => {
    const r = row || {}
    const rawDate = r.date || r.jour || r.day || r.label || `J${i + 1}`
    let label = String(rawDate)
    const dt = new Date(rawDate)
    if (!Number.isNaN(dt.getTime())) {
      label = dt.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })
    }
    return {
      date: label,
      valides: Number(r.valides ?? r.valide ?? r.validés ?? 0) || 0,
      rejetes_ia: Number(r.rejetes_ia ?? r.rejets_ia ?? r.rejetes_pre_apurement ?? 0) || 0,
      rejetes_agent: Number(r.rejetes_agent ?? r.rejets_agent ?? 0) || 0,
      corriges: Number(r.corriges ?? r.corrigés ?? r.corrections ?? 0) || 0,
    }
  })
}

export default function ActivityChart({ data }) {
  const chartData = normalize(data)

  return (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <p className="text-sm font-semibold text-navy mb-1">Activité quotidienne</p>
      <p className="text-xs text-gray-400 mb-4">30 derniers jours</p>
      {chartData.length === 0 ? (
        <div className="h-72 flex items-center justify-center text-gray-400 text-sm">
          Aucune donnée d'activité disponible
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Bar dataKey="valides" name="Validés" stackId="a" fill={COLORS.valides} />
            <Bar dataKey="rejetes_ia" name="Rejetés IA" stackId="a" fill={COLORS.rejetes_ia} />
            <Bar dataKey="rejetes_agent" name="Rejetés agent" stackId="a" fill={COLORS.rejetes_agent} />
            <Bar dataKey="corriges" name="Corrigés" stackId="a" fill={COLORS.corriges} radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
