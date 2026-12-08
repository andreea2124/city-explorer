import { useEffect, useState } from 'react'
import {
  getDestinatii,
  postDestinatie,
  patchVizitat,
  stergeDestinatie,
} from './api/destinatii.js'
import { getNevizitate, totalZile } from './utils/destinatii.js'
import Rezumat from './components/Rezumat.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import Cautare from './components/Cautare.jsx'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import PanouStatistici from './components/PanouStatistici.jsx'
import PaginaAutentificare from './components/PaginaAutentificare.jsx'
import BaraCont from './components/BaraCont.jsx'
import { citesteSesiune, scrieSesiune, stergeSesiune } from './sesiune.js'
import './App.css'

function explica(error) {
  if (error.message.includes('401')) {
    return 'Serverul a refuzat operația: sesiunea nu este valabilă.'
  }

  return `Operația nu a reușit: ${error.message}`
}

export default function App() {
  const [destinatii, setDestinatii] = useState([])
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)
  const [eroareActiune, setEroareActiune] = useState(null)
  const [seTrimite, setSeTrimite] = useState(false)
  const [cautare, setCautare] = useState('')
  const [sesiune, setSesiune] = useState(citesteSesiune)

  useEffect(() => {
    async function incarca() {
      try {
        const date = await getDestinatii()
        setDestinatii(date)
      } catch (error) {
        setEroare(error.message)
      } finally {
        setIncarcare(false)
      }
    }

    incarca()
  }, [])

  function schimbaSesiunea(noua) {
    setSesiune(noua)
    setEroareActiune(null)
  }

  function handleIntrare(token, email) {
    const noua = { rol: 'utilizator', email, token }
    scrieSesiune(noua)
    schimbaSesiunea(noua)
  }

  function handleVizitator() {
    const noua = { rol: 'vizitator' }
    scrieSesiune(noua)
    schimbaSesiunea(noua)
  }

  function handleIesire() {
    stergeSesiune()
    schimbaSesiunea(null)
  }

  async function handleToggle(id) {
    const destinatie = destinatii.find((d) => d.id === id)

    try {
      const salvata = await patchVizitat(id, !destinatie.vizitat, sesiune.token)
      setDestinatii((curent) => curent.map((d) => (d.id === id ? salvata : d)))
      setEroareActiune(null)
    } catch (error) {
      setEroareActiune(explica(error))
    }
  }

  async function handleAdd(destinatie) {
    setSeTrimite(true)

    try {
      const salvata = await postDestinatie(destinatie, sesiune.token)
      setDestinatii((curent) => [...curent, salvata])
      setEroareActiune(null)
      return true
    } catch (error) {
      setEroareActiune(explica(error))
      return false
    } finally {
      setSeTrimite(false)
    }
  }

  async function handleSterge(id) {
    try {
      await stergeDestinatie(id, sesiune.token)
      setDestinatii((curent) => curent.filter((d) => d.id !== id))
      setEroareActiune(null)
    } catch (error) {
      setEroareActiune(explica(error))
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
        onSterge={handleSterge}
        autentificat={autentificat}
      />
    )
  }

  // după toate hook-urile, ca ele să fie apelate la fiecare randare
  if (!sesiune) {
    return (
      <PaginaAutentificare
        onIntrare={handleIntrare}
        onVizitator={handleVizitator}
      />
    )
  }

  const autentificat = sesiune.rol === 'utilizator'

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
      <BaraCont sesiune={sesiune} onIesire={handleIesire} />
      <Rezumat
        total={destinatii.length}
        nevizitate={nevizitate.length}
        zile={totalZile(nevizitate)}
      />
      {autentificat ? (
        <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />
      ) : (
        <p className="doar-citire">
          Ești vizitator. Intră în cont ca să adaugi, să marchezi sau să ștergi
          destinații.
        </p>
      )}
      {eroareActiune && <p className="stare eroare">{eroareActiune}</p>}
      <Cautare valoare={cautare} onChange={setCautare} />
      <PanouStatistici />
      {deseneazaLista()}
    </main>
  )
}
