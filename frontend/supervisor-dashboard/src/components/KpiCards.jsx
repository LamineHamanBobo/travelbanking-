const ChipIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="6" y="6" width="12" height="12" rx="2" />
    <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
  </svg>
)

const UserIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
  </svg>
)

function Trend({ value }) {
  if (value === undefined || value === null || value === '') return null
  const num = typeof value === 'number' ? value : parseFloat(value)
  if (Number.isNaN(num)) return null
  const positive = num >= 0
  return (
    <span className={`text-xs font-medium ${positive ? 'text-ecogreen' : 'text-ecored'}`}>
      {positive ? '+' : ''}
      {num}% vs mois dernier
    </span>
  )
}

function Card({ value, label, sub, accentBar, valueColor, bgIcon, icon, trend }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-5 relative overflow-hidden">
      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${accentBar}`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className={`text-3xl font-bold mt-1 ${valueColor}`}>{value}</p>
          <p className="text-xs text-gray-400 mt-1">{sub}</p>
          <div className="mt-2">
            <Trend value={trend} />
          </div>
        </div>
        {icon && (
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${bgIcon}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}

export default function KpiCards({ data }) {
  const d = data || {}
  const fmt = (v) => (v === undefined || v === null ? '—' : v)

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card
        value={fmt(d.dossiers_soumis)}
        label="Dossiers soumis"
        sub="Total ce mois"
        accentBar="bg-navy"
        valueColor="text-navy"
        trend={d.dossiers_soumis_trend ?? d.trend_dossiers_soumis}
      />
      <Card
        value={fmt(d.apurements_valides)}
        label="Apurements validés"
        sub="Confirmés par l'agent"
        accentBar="bg-ecogreen"
        valueColor="text-ecogreen"
        trend={d.apurements_valides_trend ?? d.trend_apurements_valides}
      />
      <Card
        value={fmt(d.rejetes_ia)}
        label="Rejetés pré-apurement IA"
        sub="Filtrés automatiquement"
        accentBar="bg-ecoorange"
        valueColor="text-ecoorange"
        bgIcon="bg-ecoorangebg text-ecoorange"
        icon={<ChipIcon className="w-5 h-5" />}
        trend={d.rejetes_ia_trend ?? d.trend_rejetes_ia}
      />
      <Card
        value={fmt(d.rejetes_agent)}
        label="Rejetés par l'agent"
        sub="Décision humaine"
        accentBar="bg-ecored"
        valueColor="text-ecored"
        bgIcon="bg-ecoredbg text-ecored"
        icon={<UserIcon className="w-5 h-5" />}
        trend={d.rejetes_agent_trend ?? d.trend_rejetes_agent}
      />
    </div>
  )
}
