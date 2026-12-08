const API_URL = 'http://localhost:3000/api'

async function cere(cale, optiuni) {
  const response = await fetch(`${API_URL}${cale}`, optiuni)

  if (!response.ok) {
    throw new Error(`Serverul a răspuns cu ${response.status}`)
  }

  // 204 nu are corp
  if (response.status === 204) {
    return
  }

  return response.json()
}

export function getDestinatii() {
  return cere('/destinatii')
}

export function postDestinatie(d, token) {
  return cere('/destinatii', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(d),
  })
}

export function patchVizitat(id, vizitat, token) {
  return cere(`/destinatii/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ vizitat }),
  })
}

export function stergeDestinatie(id, token) {
  return cere(`/destinatii/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
}
