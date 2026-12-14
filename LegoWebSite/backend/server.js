require('dotenv').config()
const express = require('express')
const mysql = require('mysql2/promise')
const cors = require('cors')

const app = express()
app.use(cors()) // Allow Vue.js (port 5173) to call the API (port 3000)
app.use(express.json()) // Parse incoming JSON payloads in req.body

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`)
  next()
})

// Connection pool to the MySQL lego_db database
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: 'lego_db',
  allowPublicKeyRetrieval: true
})

// ================= INSIDERS ROUTES (ACCOUNTS) =================
//adding insiders points

app.put('/api/insiders/:id/points', async (req, res) => {
  const { points } = req.body

  if (typeof points !== 'number' || points <= 0) {
    return res.status(400).json({ error: 'Invalid points value' })
  }

  try {
    const [result] = await pool.query(
      'UPDATE insiders SET insiderPoints = COALESCE(insiderPoints, 0) + ? WHERE id = ?',
      [points, req.params.id]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Account not found' })
    }

    res.status(200).json({ id: Number(req.params.id), addedPoints: points })
  } catch (err) {
    console.error('Error updating insider points:', err)
    res.status(500).json({ error: 'Server error while updating points' })
  }
})

// Get all Insider accounts (excluding passwords)
app.get('/api/insiders', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, lastName, email, insiderPoints, admin FROM insiders ORDER BY id ASC'
    )
    res.status(200).json(rows)
  } catch (err) {
    res.status(500).json({ error: 'Server error while fetching accounts' })
  }
})

// Get a single account by ID
app.get('/api/insiders/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, lastName, email, insiderPoints, admin FROM insiders WHERE id = ?',
      [req.params.id]
    )
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Account not found' })
    }
    res.status(200).json(rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

// Create a new account (Sign Up)
app.post('/api/insiders', async (req, res) => {
  const { name, lastName, email, password } = req.body

  if (!name || !lastName || !email || !password) {
    return res.status(400).json({ error: 'All fields are required.' })
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO insiders (name, lastName, email, password, insiderPoints) VALUES (?, ?, ?, ?, 0)',
      [name, lastName, email, password]
    )

    res.status(201).json({
      id: result.insertId,
      name,
      lastName,
      email,
      insiderPoints: 0
    })
  } catch (err) {
    console.error('Signup error:', err)
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'This email is already in use.' })
    }
    res.status(500).json({ error: 'Server error during sign up' })
  }
})

// User authentication (Log In)
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body

  if (!email?.trim() || !password?.trim()) {
    return res.status(400).json({ error: 'Email and password are required.' })
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, name, lastName, email, insiderPoints FROM insiders WHERE email = ? AND password = ?',
      [email.trim(), password.trim()]
    )

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    res.status(200).json(rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Server error during login' })
  }
})

// ================= LEGO SETS ROUTES =================

// Get all Lego sets (for Store.vue)
app.get('/api/sets', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM lego_sets ORDER BY id ASC')
    // MySQL returns DECIMAL as a string, convert it to a number for Vue
    const formattedRows = rows.map(set => ({
      ...set,
      price: Number(set.price)
    }))
    res.status(200).json(formattedRows)
  } catch (err) {
    res.status(500).json({ error: 'Server error while loading sets' })
  }
})

// Get a specific Lego set by ID (for Command.vue)
app.get('/api/sets/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM lego_sets WHERE id = ?', [req.params.id])
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Lego set not found' })
    }
    const set = { ...rows[0], price: Number(rows[0].price) }
    res.status(200).json(set)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

// Update the stock quantity of a Lego set (e.g., after an order)
app.put('/api/sets/:id', async (req, res) => {
  const { quantity } = req.body
  if (typeof quantity !== 'number' || quantity < 0) {
    return res.status(400).json({ error: 'Invalid quantity' })
  }

  try {
    const [result] = await pool.query(
      'UPDATE lego_sets SET quantity = ? WHERE id = ?',
      [quantity, req.params.id]
    )
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Lego set not found' })
    }
    res.status(200).json({ id: Number(req.params.id), quantity })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

//================== ORDERS ROUTES =================

//Get all orders 
app.get('/api/orders', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM orders ORDER BY id_order ASC')
    res.status(200).json(rows)
  } catch (err) {
    res.status(500).json({ error: 'Server error while loading orders' })
  }
})

//Get an order by the userID of the client who made the order
app.get('/api/orders/user/:userId', async (req, res) => {
  const { userId } = req.params

  try {
    const [rows] = await pool.query(
      `SELECT 
         orders.id_order,
         orders.id_user,
         orders.id_set,
         orders.quantity,
         orders.status,
         orders.adress,
         lego_sets.name AS set_name,
         lego_sets.price AS set_price
       FROM orders
       JOIN lego_sets ON orders.id_set = lego_sets.id
       WHERE orders.id_user = ?
       ORDER BY orders.id_order DESC`,
      [userId]
    )
    const formattedRows = rows.map(row => ({
      ...row,
      set_price: Number(row.set_price)
    }))
    res.status(200).json(formattedRows)
  } catch (err) {
    console.error('Erreur lors de la récupération des commandes :', err)
    res.status(500).json({ error: 'Server error while loading user orders' })
  }
})

//Change the status of an order by searching with it id 
app.put('/api/orders/:id', async (req, res) => {
  const { status } = req.body
  try {
    const [result] = await pool.query(
      'UPDATE orders SET status = ? WHERE id_order = ?',
      [status, req.params.id]
    )
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' })
    }
    res.status(200).json({ id_order: Number(req.params.id), status })
  } catch (err) {
    res.status(500).json({ error: 'Server error while updating order' })
  }
})

//Delete an order with it id 
app.delete('/api/orders/:id', async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM orders WHERE id_order = ?',
      [req.params.id]
    )
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' })
    }
    res.status(200).json({ message: 'Order deleted', id_order: Number(req.params.id) })
  } catch (err) {
    res.status(500).json({ error: 'Server error while deleting order' })
  }
})

//Add a order to the database for the order form
app.post('/api/orders', async (req, res) => {
  const { id_set, id_user, quantity, adress } = req.body

  if (!id_set || !id_user || !quantity || !adress) {
    return res.status(400).json({ error: 'All fields are required.' })
  }

  try {
    const [sets] = await pool.query('SELECT price, quantity FROM lego_sets WHERE id = ?', [id_set])
    if (sets.length === 0) return res.status(404).json({ error: 'Lego set not found' })
    if (sets[0].quantity < quantity) return res.status(400).json({ error: 'Not enough stock available' })

    const earnedPoints = Math.round(Number(sets[0].price) * quantity * 7.5)

    const [result] = await pool.query(
      'INSERT INTO orders (id_set, id_user, quantity, adress) VALUES (?, ?, ?, ?)',
      [id_set, id_user, quantity, adress]
    )

    await pool.query('UPDATE lego_sets SET quantity = quantity - ? WHERE id = ?', [quantity, id_set])

    await pool.query(
      'UPDATE insiders SET insiderPoints = insiderPoints + ? WHERE id = ?',
      [earnedPoints, id_user]
    )

    res.status(201).json({
      id_order: result.insertId,
      id_set,
      id_user,
      quantity,
      status: 'Pending',
      adress,
      earnedPoints
    })
  } catch (err) {
    console.error('Error creating order:', err)
    res.status(500).json({ error: 'Server error while creating order' })
  }
})


  // ================= FACTORY REQUESTS ROUTES =================

// Get every factory request (for Factory.vue)
app.get('/api/factory-requests', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
         factoryRequests.id_request,
         factoryRequests.id_set,
         factoryRequests.quantity,
         factoryRequests.status,
         lego_sets.name AS set_name
       FROM factoryRequests
       JOIN lego_sets ON factoryRequests.id_set = lego_sets.id
       ORDER BY factoryRequests.id_request ASC`
    )
    res.status(200).json(rows)
  } catch (err) {
    res.status(500).json({ error: 'Server error while loading factory requests' })
  }
})

// Get a specific factory request by its ID (id_request)
app.get('/api/factory-requests/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
         factoryRequests.id_request,
         factoryRequests.id_set,
         factoryRequests.quantity,
         factoryRequests.status,
         lego_sets.name AS set_name
       FROM factoryRequests
       JOIN lego_sets ON factoryRequests.id_set = lego_sets.id
       WHERE factoryRequests.id_request = ?`,
      [req.params.id]
    )

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Factory request not found' })
    }

    res.status(200).json(rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Server error while fetching factory request' })
  }
})


// Post in factory
app.post('/api/factory-requests', async (req, res) => {
  const { id_set, quantity } = req.body

  if (!id_set || !quantity) {
    return res.status(400).json({ error: 'id_set et quantity sont requis.' })
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO factoryRequests (id_set, quantity, status) VALUES (?, ?, ?)',
      [id_set, quantity, 'Pending']
    )

    res.status(201).json({
      id_request: result.insertId,
      id_set,
      quantity,
      status: 'Pending'
    })
  } catch (err) {
    console.error('Erreur lors de la création de la demande usine :', err)
    res.status(500).json({ error: 'Server error while creating factory request' })
  }
})

//delete factory request and update stock
app.delete('/api/factory-requests/:id', async (req, res) => {
  const requestId = req.params.id;

  try {

    const [rows] = await pool.query('SELECT id_set, quantity FROM factoryRequests WHERE id_request = ?', [requestId]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: "Demande introuvable" });
    }

    const { id_set, quantity } = rows[0];


    await pool.query('UPDATE lego_sets SET quantity = quantity + ? WHERE id = ?', [quantity, id_set]);


    await pool.query('DELETE FROM factoryRequests WHERE id_request = ?', [requestId]);

    res.status(200).json({ message: "Commande reçue et stock mis à jour !" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});


// Start the server
app.listen(3000, () => {
  console.log('Lego API server running at http://127.0.0.1:3000')
})
