import { useState } from 'react'
import { apurer, anomalie } from '../api/client.js'

export default function ActionBar({ dossierId, selectedTxnIds, onResolved }) {
  const [showModal, setShowModal] = useState(false)
  const [contenu, setContenu] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleApurer() {
    if (!dossierId) return
    setSubmitting(true)
    setError('')
    try {
      await apurer(dossierId, selectedTxnIds)
      onResolved?.()
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          "Erreur lors de l'apurement."
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleAnomalie() {
    if (!dossierId || !contenu.trim()) return
    setSubmitting(true)
    setError('')
    try {
      await anomalie(dossierId, contenu.trim())
      setShowModal(false)
      setContenu('')
      onResolved?.()
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          "Erreur lors du signalement."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 flex items-center justify-between gap-4">
        <div className="text-sm text-gray-500">
          {selectedTxnIds.length} transaction{selectedTxnIds.length > 1 ? 's' : ''} à apurer
          {error && <span className="ml-3 text-ecoRed">{error}</span>}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setError('')
              setShowModal(true)
            }}
            className="text-sm font-semibold px-4 py-2.5 rounded-lg border transition"
            style={{ color: '#E24B4A', borderColor: '#E24B4A' }}
          >
            Signaler une anomalie
          </button>
          <button
            onClick={handleApurer}
            disabled={submitting}
            className="text-sm font-semibold px-6 py-2.5 rounded-lg text-white bg-navy hover:opacity-90 transition disabled:opacity-60"
          >
            {submitting ? 'Traitement…' : 'Apurer'}
          </button>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-1">
              Signaler une anomalie
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Décrivez l'anomalie constatée sur ce dossier.
            </p>
            <textarea
              value={contenu}
              onChange={(e) => setContenu(e.target.value)}
              rows={5}
              placeholder="Ex : Pièce justificative manquante, montant incohérent…"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-turquoise resize-none"
            />
            {error && (
              <div className="mt-3 text-sm text-ecoRed bg-ecoRedBg rounded-lg px-3 py-2">
                {error}
              </div>
            )}
            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={() => {
                  setShowModal(false)
                  setError('')
                }}
                className="text-sm font-semibold px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={handleAnomalie}
                disabled={submitting || !contenu.trim()}
                className="text-sm font-semibold px-5 py-2 rounded-lg text-white transition disabled:opacity-50"
                style={{ backgroundColor: '#E24B4A' }}
              >
                {submitting ? 'Envoi…' : 'Signaler'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
