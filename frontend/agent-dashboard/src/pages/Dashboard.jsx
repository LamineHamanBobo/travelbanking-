import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { getVoyages } from '../api/client.js'
import VoyageList from '../components/VoyageList.jsx'
import DossierDetail from '../components/DossierDetail.jsx'
import ActionBar from '../components/ActionBar.jsx'

// Defensive helper: extract the dossier id from a voyage object
export function getDossierId(v) {
  return (
    v?.dossier?.id ?? v?.dossier_id ?? v?.id ?? v?.dossierId ?? null
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [voyages, setVoyages] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [selectedTxnIds, setSelectedTxnIds] = useState([])
  const [loading, setLoading] = useState(true)
  const selectedIdRef = useRef(null)

  let agent = null
  try {
    agent = JSON.parse(localStorage.getItem('agent') || 'null')
  } catch {
    agent = null
  }

  const load = useCallback(async () => {
    try {
      const data = await getVoyages()
      const list = Array.isArray(data) ? data : data?.voyages || data?.items || []
      setVoyages(list)
      // keep current selection or pick first
      const currentId = selectedIdRef.current
      const stillExists = list.some((v) => getDossierId(v) === currentId)
      if (!stillExists && list.length > 0) {
        const first = getDossierId(list[0])
        setSelectedId(first)
        selectedIdRef.current = first
      } else if (list.length === 0) {
        setSelectedId(null)
        selectedIdRef.current = null
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        localStorage.removeItem('token')
        navigate('/login')
      }
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    load()
    const interval = setInterval(load, 10000)
    return () => clearInterval(interval)
  }, [load])

  const selectedVoyage = voyages.find((v) => getDossierId(v) === selectedId) || null

  function handleSelect(id) {
    setSelectedId(id)
    selectedIdRef.current = id
  }

  function handleResolved(id) {
    // remove dossier and advance to next
    setVoyages((prev) => {
      const remaining = prev.filter((v) => getDossierId(v) !== id)
      const next = remaining.length > 0 ? getDossierId(remaining[0]) : null
      setSelectedId(next)
      selectedIdRef.current = next
      return remaining
    })
  }

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('agent')
    navigate('/login')
  }

  return (
    <div className="h-screen flex flex-col bg-bg">
      {/* Top bar */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-5 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-navy flex items-center justify-center text-white text-sm font-bold">
            E
          </div>
          <span className="font-bold text-navy">Ecobank</span>
          <span className="text-gray-300">|</span>
          <span className="text-sm text-gray-600">Espace Agent</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">
            {agent?.nom || agent?.name || agent?.email || 'Agent'}
          </span>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 hover:text-ecoRed transition"
          >
            Déconnexion
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left column fixed 280px */}
        <aside className="w-[280px] shrink-0 border-r border-gray-200 bg-white overflow-y-auto">
          <VoyageList
            voyages={voyages}
            selectedId={selectedId}
            onSelect={handleSelect}
            loading={loading}
          />
        </aside>

        {/* Right column */}
        <main className="flex-1 flex flex-col overflow-hidden relative">
          {selectedVoyage ? (
            <>
              <div className="flex-1 overflow-y-auto pb-24">
                <DossierDetail
                  voyage={selectedVoyage}
                  onSelectedTxnsChange={setSelectedTxnIds}
                />
              </div>
              <ActionBar
                dossierId={selectedId}
                selectedTxnIds={selectedTxnIds}
                onResolved={() => handleResolved(selectedId)}
              />
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              {loading ? 'Chargement…' : 'Aucun dossier à traiter.'}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
