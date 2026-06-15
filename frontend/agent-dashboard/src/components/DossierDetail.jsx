import { useState, useEffect } from 'react'
import TabResume from './TabResume.jsx'
import TabTransactions from './TabTransactions.jsx'
import TabPieces from './TabPieces.jsx'
import { getDossierId } from '../pages/Dashboard.jsx'

function getClient(v) {
  return v?.client || v?.dossier?.client || {}
}
function getDestination(v) {
  return v?.pays_destination || v?.destination || v?.dossier?.pays_destination || '—'
}

const TABS = [
  { key: 'resume', label: 'Résumé' },
  { key: 'transactions', label: 'Transactions' },
  { key: 'pieces', label: 'Pièces justificatives' },
]

export default function DossierDetail({ voyage, onSelectedTxnsChange }) {
  const [tab, setTab] = useState('resume')
  const dossierId = getDossierId(voyage)

  // reset to résumé tab when switching dossiers
  useEffect(() => {
    setTab('resume')
  }, [dossierId])

  const client = getClient(voyage)

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900">
          {client?.nom || ''} {client?.prenom || ''}
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Destination : {getDestination(voyage)}
          {client?.cid ? ` · CID ${client.cid}` : ''}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200 mb-5">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium -mb-px border-b-2 transition ${
              tab === t.key
                ? 'border-navy text-navy'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'resume' && <TabResume voyage={voyage} />}
      {tab === 'transactions' && (
        <TabTransactions
          voyage={voyage}
          onSelectedTxnsChange={onSelectedTxnsChange}
        />
      )}
      {tab === 'pieces' && <TabPieces voyage={voyage} />}
    </div>
  )
}
