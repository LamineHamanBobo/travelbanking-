import { useState, useEffect, useMemo } from 'react'
import { getDossierId } from '../pages/Dashboard.jsx'

function getPreApurees(v) {
  const arr = v?.txns_pre_apurees || v?.dossier?.txns_pre_apurees || v?.txnsPreApurees || []
  return Array.isArray(arr) ? arr : []
}
function getRestantes(v) {
  const arr = v?.txns_restantes || v?.dossier?.txns_restantes || v?.txnsRestantes || []
  return Array.isArray(arr) ? arr : []
}

function txnId(t) {
  return t?.id ?? t?.txn_id ?? t?.transaction_id ?? null
}
function fmtMoney(t) {
  const amt = Number(t?.montant ?? t?.amount ?? 0)
  const dev = t?.devise || t?.currency || 'EUR'
  return `${dev} ${Number.isNaN(amt) ? 0 : amt.toFixed(2)}`
}
function fmtPlace(t) {
  const pays = t?.pays || t?.country || ''
  const ville = t?.ville || t?.city || ''
  return [pays, ville].filter(Boolean).join(' · ') || '—'
}
function fmtDate(t) {
  const raw = t?.date_transaction || t?.date || t?.created_at || ''
  if (!raw) return ''
  try {
    const d = new Date(raw)
    if (!Number.isNaN(d.getTime())) {
      return `${d.toLocaleDateString('fr-FR')} · ${d.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      })}`
    }
  } catch {
    /* noop */
  }
  return String(raw)
}

export default function TabTransactions({ voyage, onSelectedTxnsChange }) {
  const dossierId = getDossierId(voyage)
  const preApurees = getPreApurees(voyage)
  const restantes = getRestantes(voyage)

  // Build a master map of all transactions by id
  const allTxns = useMemo(() => {
    const map = new Map()
    ;[...preApurees, ...restantes].forEach((t) => {
      const id = txnId(t)
      if (id != null) map.set(id, t)
    })
    return map
  }, [preApurees, restantes])

  // Selected ids start as the IA pre-cleared ones
  const [selectedIds, setSelectedIds] = useState(() =>
    preApurees.map(txnId).filter((id) => id != null)
  )

  // reset selection when dossier changes
  useEffect(() => {
    setSelectedIds(preApurees.map(txnId).filter((id) => id != null))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dossierId])

  // lift state up
  useEffect(() => {
    onSelectedTxnsChange?.(selectedIds)
  }, [selectedIds, onSelectedTxnsChange])

  function add(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }
  function remove(id) {
    setSelectedIds((prev) => prev.filter((x) => x !== id))
  }

  const selectedTxns = selectedIds
    .map((id) => allTxns.get(id))
    .filter(Boolean)
  const unselectedTxns = [...allTxns.entries()]
    .filter(([id]) => !selectedIds.includes(id))
    .map(([, t]) => t)

  // ids that were originally pre-apurees → for "ajouté" badge logic
  const originalPreIds = useMemo(
    () => new Set(preApurees.map(txnId).filter((id) => id != null)),
    [preApurees]
  )

  const total = selectedTxns.reduce(
    (sum, t) => sum + Number(t?.montant ?? t?.amount ?? 0),
    0
  )

  return (
    <div className="space-y-5">
      {/* Top: selected / pre-cleared */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-gray-800">
            Transactions pré-apurées par l'IA
          </h3>
          <span
            className="text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{ backgroundColor: '#E1F5EE', color: '#1D9E75' }}
          >
            {selectedTxns.length} sélectionnée{selectedTxns.length > 1 ? 's' : ''}
          </span>
        </div>

        <ul className="space-y-2">
          {selectedTxns.length === 0 && (
            <li className="text-sm text-gray-400 py-2">Aucune transaction sélectionnée.</li>
          )}
          {selectedTxns.map((t) => {
            const id = txnId(t)
            const isAdded = !originalPreIds.has(id)
            return (
              <li
                key={id}
                className="flex items-center justify-between bg-white border border-gray-100 rounded-xl px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs shrink-0"
                    style={{ backgroundColor: '#1D9E75' }}
                  >
                    ✓
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate flex items-center gap-2">
                      {fmtPlace(t)}
                      {isAdded && (
                        <span
                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                          style={{ backgroundColor: '#EEEDFE', color: '#534AB7' }}
                        >
                          ajouté
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500">{fmtDate(t)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-semibold text-gray-900">
                    {fmtMoney(t)}
                  </span>
                  <button
                    onClick={() => remove(id)}
                    className="text-xs font-semibold px-3 py-1 rounded-lg border transition"
                    style={{ color: '#E24B4A', borderColor: '#E24B4A' }}
                  >
                    Retirer
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Orange divider */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px" style={{ backgroundColor: '#EF9F27' }} />
        <span className="text-xs font-semibold whitespace-nowrap" style={{ color: '#EF9F27' }}>
          Non sélectionnées par l'IA
        </span>
        <div className="flex-1 h-px" style={{ backgroundColor: '#EF9F27' }} />
      </div>

      {/* Bottom: remaining to clear */}
      <div>
        <h3 className="text-sm font-semibold text-gray-800 mb-2">
          Restantes à apurer du client
        </h3>
        <ul className="space-y-2">
          {unselectedTxns.length === 0 && (
            <li className="text-sm text-gray-400 py-2">Aucune transaction restante.</li>
          )}
          {unselectedTxns.map((t) => {
            const id = txnId(t)
            return (
              <li
                key={id}
                className="flex items-center justify-between bg-white border border-gray-100 rounded-xl px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-full border-2 border-gray-300 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {fmtPlace(t)}
                    </p>
                    <p className="text-xs text-gray-500">{fmtDate(t)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-semibold text-gray-900">
                    {fmtMoney(t)}
                  </span>
                  <button
                    onClick={() => add(id)}
                    className="text-xs font-semibold px-3 py-1 rounded-lg text-white transition"
                    style={{ backgroundColor: '#1D9E75' }}
                  >
                    + Ajouter
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Total bar */}
      <div
        className="rounded-xl px-4 py-3 flex items-center justify-between"
        style={{ backgroundColor: '#EEEDFE' }}
      >
        <span className="text-sm font-semibold text-gray-700">
          Total sélection à apurer :
        </span>
        <span className="text-base font-bold" style={{ color: '#534AB7' }}>
          EUR {total.toFixed(2)}
        </span>
      </div>
    </div>
  )
}
