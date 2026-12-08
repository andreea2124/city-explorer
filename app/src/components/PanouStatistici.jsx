import { useEffect, useState } from 'react'
import { getStatistici } from '../api/statistici.js'

export default function PanouStatistici() {
  const [prag, setPrag] = useState('3')
  const [tara, setTara] = useState('')
  const [statistici, setStatistici] = useState(null)
  const [eroare, setEroare] = useState(null)

  useEffect(() => {
    // un răspuns sosit târziu nu mai suprascrie unul mai nou
    let anulat = false

    async function incarca() {
      try {
        const rezultat = await getStatistici(prag, tara)

        if (!anulat) {
          setStatistici(rezultat)
          setEroare(null)
        }
      } catch (err) {
        if (!anulat) {
          setEroare(err.message)
        }
      }
    }

    incarca()

    return () => {
      anulat = true
    }
  }, [prag, tara])

  function deseneazaCifre() {
    if (eroare) {
      return <p className="stare eroare">Statistici indisponibile: {eroare}</p>
    }

    if (statistici === null) {
      return <p className="stare">Se încarcă statisticile...</p>
    }

    return (
      <ul>
        <li>Destinații: {statistici.destinatii}</li>
        <li>Total zile: {statistici.zile}</li>
        <li>Media: {statistici.medie} zile</li>
      </ul>
    )
  }

  return (
    <section className="panou">
      <h2>Statistici</h2>

      <label>
        Cel puțin{' '}
        <input
          type="number"
          value={prag}
          onChange={(event) => setPrag(event.target.value)}
        />{' '}
        zile
      </label>{' '}
      <label>
        Țara{' '}
        <input
          type="text"
          placeholder="toate"
          value={tara}
          onChange={(event) => setTara(event.target.value)}
        />
      </label>

      {deseneazaCifre()}
    </section>
  )
}
