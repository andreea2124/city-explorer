const API_URL = 'http://localhost:3001'

async function cere(cale, optiuni) {
  const response = await fetch(`${API_URL}${cale}`, optiuni)

  if (!response.ok) {
    throw new Error(`Serverul a răspuns cu ${response.status}`)
  }

  return response.json()
}

export function getDestinatii(pagina) {
  return cere(`/destinatii?_page=${pagina}&_per_page=20`)
}

export function postDestinatie(d) {
  return cere('/destinatii', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(d),
  })
}

export function patchVizitat(id, vizitat) {
  return cere(`/destinatii/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ vizitat }),
  })
}

export function deleteDestinatie(id) {
  return cere(`/destinatii/${id}`, { method: 'DELETE' })
}
