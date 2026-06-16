import { useEffect, useState, useCallback } from 'react'
import { getKpis, getTauxDesaccord, getActivite, getAlertes } from '../api/client.js'
import KpiCards from '../components/KpiCards.jsx'
import DesaccordBand from '../components/DesaccordBand.jsx'
import ActivityChart from '../components/ActivityChart.jsx'
import RepartitionBars from '../components/RepartitionBars.jsx'
import AlertesList from '../components/AlertesList.jsx'
import AgentActivity from '../components/AgentActivity.jsx'

export default function Dashboard() {
  const [kpis, setKpis] = useState(null)
  const [taux, setTaux] = useState(null)
  const [activite, setActivite] = useState([])
  const [alertes, setAlertes] = useState([])
  const [lastUpdate, setLastUpdate] = useState(null)

  const supervisorName = localStorage.getItem('supervisorName') || 'Superviseur'

  const fetchAll = useCallback(async () => {
    const results = await Promise.allSettled([
      getKpis(),
      getTauxDesaccord(),
      getActivite(),
      getAlertes(),
    ])
    if (results[0].status === 'fulfilled') setKpis(results[0].value)
    if (results[1].status === 'fulfilled') setTaux(results[1].value)
    if (results[2].status === 'fulfilled') {
      const v = results[2].value
      setActivite(Array.isArray(v) ? v : v?.activite || v?.data || [])
    }
    if (results[3].status === 'fulfilled') {
      const v = results[3].value
      setAlertes(Array.isArray(v) ? v : v?.alertes || v?.data || [])
    }
    setLastUpdate(new Date())
  }, [])

  useEffect(() => {
    fetchAll()
    const id = setInterval(fetchAll, 60000)
    return () => clearInterval(id)
  }, [fetchAll])

  const initials = supervisorName
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="min-h-screen bg-ecobg">
      {/* Top nav */}
      <nav className="fixed top-0 left-0 right-0 z-30 bg-navy text-white h-16 flex items-center px-6 shadow-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center font-bold text-sm">
            TB
          </div>
          <span className="text-lg font-bold">TravelBanking</span>
        </div>
        <span className="ml-6 text-sm text-white font-medium hidden md:inline">
          Dashboard superviseur — Lecture seule
        </span>
        <span className="ml-3 text-xs bg-white/15 text-gray-200 px-2 py-0.5 rounded-full hidden md:inline">
          Lecture seule
        </span>

        <div className="ml-auto flex items-center gap-4">
          <select
            className="bg-white/10 text-white text-sm rounded-lg px-3 py-1.5 border border-white/20 focus:outline-none"
            defaultValue="Juin 2025"
          >
            <option className="text-black">Juin 2025</option>
            <option className="text-black">Mai 2025</option>
            <option className="text-black">Avril 2025</option>
          </select>
          <div className="flex items-center gap-2">
            <span className="text-sm hidden sm:inline">{supervisorName}</span>
            <div className="w-9 h-9 rounded-full bg-ecopurple flex items-center justify-center text-white text-sm font-semibold">
              {initials}
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="pt-20 pb-10 px-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-navy">Vue d'ensemble</h1>
          {lastUpdate && (
            <span className="text-xs text-gray-400">
              Actualisé à {lastUpdate.toLocaleTimeString('fr-FR')} · auto 60s
            </span>
          )}
        </div>

        <KpiCards data={kpis} />

        <DesaccordBand data={taux} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ActivityChart data={activite} />
          <RepartitionBars activite={activite} kpis={kpis} taux={taux} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AlertesList data={alertes} />
          <AgentActivity taux={taux} />
        </div>
      </main>
    </div>
  )
}
