function getDocuments(v) {
  const arr =
    v?.documents || v?.dossier?.documents || v?.pieces || []
  return Array.isArray(arr) ? arr : []
}

function iconFor(type) {
  const t = (type || '').toLowerCase()
  if (t.includes('facture') || t.includes('invoice')) return '🧾'
  if (t.includes('billet') || t.includes('ticket')) return '🎫'
  if (t.includes('hotel') || t.includes('hébergement')) return '🏨'
  if (t.includes('passport') || t.includes('passeport')) return '🛂'
  return '📄'
}

export default function TabPieces({ voyage }) {
  const documents = getDocuments(voyage)

  if (documents.length === 0) {
    return <p className="text-sm text-gray-400">Aucune pièce justificative.</p>
  }

  return (
    <ul className="space-y-2">
      {documents.map((doc, i) => {
        const type = doc?.type_doc || doc?.type || 'Document'
        const name = doc?.name || doc?.nom || doc?.file_path?.split('/').pop() || type
        const filePath = doc?.file_path || doc?.url || doc?.path || '#'
        const verified =
          (doc?.statut_ocr || doc?.statut || '').toString().toLowerCase().includes('verif') ||
          (doc?.statut_ocr || '').toString().toLowerCase().includes('ok') ||
          doc?.verifie === true
        return (
          <li
            key={i}
            className="flex items-center justify-between bg-white border border-gray-100 rounded-xl px-4 py-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-xl">{iconFor(type)}</span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{name}</p>
                <p className="text-xs text-gray-500">{type}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span
                className="text-xs font-semibold px-2 py-1 rounded-full"
                style={{
                  backgroundColor: verified ? '#E1F5EE' : '#FAEEDA',
                  color: verified ? '#1D9E75' : '#EF9F27',
                }}
              >
                {verified ? '✓ Vérifié' : doc?.statut_ocr || 'En attente'}
              </span>
              <a
                href={filePath}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-medium text-turquoise hover:underline"
              >
                Voir
              </a>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
