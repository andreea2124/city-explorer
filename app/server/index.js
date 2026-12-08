import express from 'express'
import cors from 'cors'
import { pool } from './db.js'
import { jurnal } from './jurnal.js'
import statistici from './rute/statistici.js'
import raportJurnal from './rute/jurnal.js'
import auth from './rute/auth.js'
import { cereToken } from './autentificare.js'

const app = express()

// afișează în terminal fiecare cerere primită
app.use((req, res, next) => {
  console.log(req.method, req.originalUrl)
  next()
})

// jurnal stă înaintea lui cors(), ca să prindă și cererile OPTIONS
app.use(jurnal)
app.use(cors())
app.use(express.json())

app.use('/api/statistici', statistici)
app.use('/api/jurnal', raportJurnal)
app.use('/api/auth', auth)

// conversiile cerute de interfață: id ca șir, vizitat ca valoare logică
const converteste = (d) => ({ ...d, id: String(d.id), vizitat: Boolean(d.vizitat) })

app.get('/api/destinatii', async (req, res) => {
  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii ORDER BY id',
  )

  res.json(randuri.map(converteste))
})

app.get('/api/destinatii/caut', async (req, res) => {
  const oras = req.query.oras ?? ''

  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE oras = ?',
    [oras],
  )

  res.json(randuri.map(converteste))
})

app.post('/api/destinatii', cereToken, async (req, res) => {
  const { oras, tara, zile } = req.body

  if (
    typeof oras !== 'string' ||
    oras.trim() === '' ||
    typeof tara !== 'string' ||
    tara.trim() === '' ||
    !Number.isInteger(zile) ||
    zile < 1 ||
    zile > 30
  ) {
    return res.status(400).json({ eroare: 'Date invalide.' })
  }

  const [rezultat] = await pool.query(
    'INSERT INTO destinatii (oras, tara, zile, vizitat) VALUES (?, ?, ?, ?)',
    [oras, tara, zile, false],
  )

  res
    .status(201)
    .json({ id: String(rezultat.insertId), oras, tara, zile, vizitat: false })
})

app.patch('/api/destinatii/:id', cereToken, async (req, res) => {
  const { id } = req.params
  const { vizitat } = req.body

  if (typeof vizitat !== 'boolean') {
    return res.status(400).json({ eroare: 'Date invalide.' })
  }

  const [rezultat] = await pool.query(
    'UPDATE destinatii SET vizitat = ? WHERE id = ?',
    [vizitat, id],
  )

  if (rezultat.affectedRows === 0) {
    return res.status(404).json({ eroare: 'Destinația nu există.' })
  }

  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE id = ?',
    [id],
  )

  res.json(converteste(randuri[0]))
})

app.delete('/api/destinatii/:id', cereToken, async (req, res) => {
  const [rezultat] = await pool.query('DELETE FROM destinatii WHERE id = ?', [
    req.params.id,
  ])

  if (rezultat.affectedRows === 0) {
    return res.status(404).json({ eroare: 'Destinația nu există.' })
  }

  res.status(204).end()
})

// rută temporară, pentru punctul 1 al fișei
app.all('/api/ecou/:id', (req, res) => {
  res.json({ params: req.params, query: req.query, body: req.body })
})

const port = Number(process.env.PORT)

app.listen(port, () => {
  console.log(`API pornit pe http://localhost:${port}`)
})
