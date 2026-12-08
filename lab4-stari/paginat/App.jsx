import { useEffect, useState } from 'react'
import {
  getDestinatii,
  postDestinatie,
  patchVizitat,
  deleteDestinatie,
} from './api/destinatii.js'
import { getNevizitate, totalZile } from './utils/destinatii.js'
import Rezumat from './components/Rezumat.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import Cautare from './components/Cautare.jsx'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import './App.css'

export default function App() {
  const [destinatii, setDestinatii] = useState([])
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)
  const [eroareActiune, setEroareActiune] = useState(null)
  const [seTrimite, setSeTrimite] = useState(false)
  const [cautare, setCautare] = useState('')
  const [pagina, setPagina] = useState(1)
  const [totalPagini, setTotalPagini] = useState(1)

  useEffect(() => {
    async function incarca() {
      try {
        const rezultat = await getDestinatii(pagina)
        setDestinatii(rezultat.data)
        setTotalPagini(rezultat.pages)
      } catch (error) {
        setEroare(error.message)
      } finally {
        setIncarcare(false)
      }
    }

    incarca()
  }, [pagina])

  async function handleToggle(id) {
    const destinatie = destinatii.find((d) => d.id === id)

    try {
      const salvata = await patchVizitat(id, !destinatie.vizitat)
      setDestinatii((curent) => curent.map((d) => (d.id === id ? salvata : d)))
      setEroareActiune(null)
    } catch (error) {
      setEroareActiune(error.message)
    }
  }

  async function handleAdd(destinatie) {
    setSeTrimite(true)

    try {
      const salvata = await postDestinatie(destinatie)
      setDestinatii((curent) => [...curent, salvata])
      setEroareActiune(null)
      return true
    } catch (error) {
      setEroareActiune(error.message)
      return false
    } finally {
      setSeTrimite(false)
    }
  }

  async function handleDelete(id) {
    try {
      await deleteDestinatie(id)
      setDestinatii((curent) => curent.filter((d) => d.id !== id))
      setEroareActiune(null)
    } catch (error) {
      setEroareActiune(error.message)
    }
  }

  const nevizitate = getNevizitate(destinatii)

  const text = cautare.trim().toLowerCase()
  const afisate = destinatii.filter(
    (d) =>
      d.oras.toLowerCase().includes(text) ||
      d.tara.toLowerCase().includes(text),
  )

  function deseneazaLista() {
    if (destinatii.length === 0) {
      return (
        <p className="gol">
          Nu există nicio destinație. Adaugă prima din formular.
        </p>
      )
    }

    if (afisate.length === 0) {
      return <p className="gol">Niciun rezultat pentru «{cautare.trim()}».</p>
    }

    return (
      <ListaDestinatii
        destinatii={afisate}
        onToggle={handleToggle}
        onDelete={handleDelete}
      />
    )
  }

  if (incarcare) {
    return (
      <main>
        <h1>City Explorer</h1>
        <p className="stare">Se încarcă destinațiile...</p>
      </main>
    )
  }

  if (eroare) {
    return (
      <main>
        <h1>City Explorer</h1>
        <p className="stare eroare">Nu am putut încărca datele: {eroare}</p>
      </main>
    )
  }

  return (
    <main>
      <h1>City Explorer</h1>
      <Rezumat
        total={destinatii.length}
        nevizitate={nevizitate.length}
        zile={totalZile(nevizitate)}
      />
      <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />
      {eroareActiune && (
        <p className="stare eroare">Modificarea nu s-a salvat: {eroareActiune}</p>
      )}
      <Cautare valoare={cautare} onChange={setCautare} />
      {deseneazaLista()}
      <div className="paginare">
        <button
          type="button"
          onClick={() => setPagina(pagina - 1)}
          disabled={pagina <= 1}
        >
          Înapoi
        </button>
        <span>
          pagina {pagina} din {totalPagini}
        </span>
        <button
          type="button"
          onClick={() => setPagina(pagina + 1)}
          disabled={pagina >= totalPagini}
        >
          Înainte
        </button>
      </div>
    </main>
  )
}
