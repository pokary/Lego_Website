require('dotenv').config()
const mysql = require('mysql2/promise')

async function setup() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    allowPublicKeyRetrieval: true,
  })

  await connection.query('CREATE DATABASE IF NOT EXISTS lego_db')
  await connection.query('USE lego_db')

  


  
await connection.query('DROP TABLE IF EXISTS orders')
await connection.query('DROP TABLE IF EXISTS factoryRequests')
await connection.query('DROP TABLE IF EXISTS insiders')
await connection.query('DROP TABLE IF EXISTS lego_sets')



  await connection.query(`
    CREATE TABLE IF NOT EXISTS insiders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(50) NOT NULL,
      lastName VARCHAR(50) NOT NULL,
      email VARCHAR(100) NOT NULL UNIQUE,
      password VARCHAR(100) NOT NULL,
      insiderPoints INT NOT NULL DEFAULT 0,
      admin BOOLEAN NOT NULL DEFAULT FALSE
    )
  `)

 
  await connection.query(`
    CREATE TABLE IF NOT EXISTS lego_sets (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      theme VARCHAR(100) NOT NULL,
      nbPieces INT NOT NULL,
      price DECIMAL(10, 2) NOT NULL,
      description TEXT NOT NULL,
      quantity INT NOT NULL DEFAULT 0
    )
  `)




  await connection.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id_order INT AUTO_INCREMENT PRIMARY KEY,
      id_set INT NOT NULL,
      id_user INT NOT NULL,
      quantity INT NOT NULL,
      status ENUM('Pending', 'Shipped', 'Delivered', 'Cancelled', 'Ready for Shipment') NOT NULL DEFAULT 'Pending',
      adress VARCHAR(255) NOT NULL,
      FOREIGN KEY (id_set) REFERENCES lego_sets(id),
      FOREIGN KEY (id_user) REFERENCES insiders(id)
    )
  `)


    await connection.query(`
    CREATE TABLE IF NOT EXISTS factoryRequests (
      id_request INT AUTO_INCREMENT PRIMARY KEY,
      id_set INT NOT NULL,
      quantity INT NOT NULL,
      status ENUM('Pending', 'Shipped', 'Delivered', 'Ready for Shipment') NOT NULL DEFAULT 'Pending',
      FOREIGN KEY (id_set) REFERENCES lego_sets(id)
    )
  `)



  
  const [users] = await connection.query('SELECT COUNT(*) AS count FROM insiders')
  if (users[0].count === 0) {
    await connection.query(
      'INSERT INTO insiders (name, lastName, email, password, insiderPoints, admin) VALUES ?',
      [[
        ['Alex', 'Doe', 'alex.doe@example.com', 'password123', 100, false],
        ['Marie', 'Smith', 'marie.smith@example.com', 'password456', 150, true]
      ]]
    )
  }

  const [sets] = await connection.query('SELECT COUNT(*) AS count FROM lego_sets')
  if (sets[0].count === 0) {
    await connection.query(
      'INSERT INTO lego_sets (name, theme, nbPieces, price, description, quantity) VALUES ?',
      [[
        ['Lego Focombe', 'Lords of the ring', 6167, 499.99, 'A detailed model of the Focombe from the Lord of the Rings series.', 10],
        ['Lego Evoli', 'Pokemon', 587, 59.99, 'A cute and colorful model of the Evoli from the Pokemon series.', 20]
      ]]
    )
  }



  const [orders] = await connection.query('SELECT COUNT(*) AS count FROM orders')
  if (orders[0].count === 0) {
    await connection.query(
      'INSERT INTO orders ( id_set, id_user, quantity, status, adress) VALUES ?',
      [[
        [1, 1, 1, 'Delivered', 'adress1'],
        [2, 1, 2, 'Shipped', 'adress1'],
        [1, 1, 1, 'Ready for Shipment', 'adress1'],
        [2, 1, 3, 'Pending', 'adress1'],
        [2, 1, 1, 'Cancelled', 'adress1'],




        [1, 2, 2, 'Shipped', 'adress2'],
        [2, 2, 1, 'Delivered', 'adress2'],
        [1, 2, 1, 'Ready for Shipment', 'adress2'],
        [2, 2, 4, 'Ready for Shipment', 'adress2'],
        [1, 2, 1, 'Pending', 'adress2']
      ]]
    )
  }


const [requests] = await connection.query('SELECT COUNT(*) AS count FROM factoryRequests')
  if (requests[0].count === 0) {
    await connection.query(
      'INSERT INTO factoryRequests (id_set, quantity, status) VALUES ?',
      [[
        [1, 15, 'Pending'],
        [2, 30, 'Ready for Shipment'],
        [1, 10, 'Shipped'],
        [2, 25, 'Delivered']
      ]]
    )
  }





  


  console.log('Base de données lego_db et tables initialisées avec succès !')
  await connection.end()
}

setup().catch((err) => {
  console.error('Erreur lors du setup :', err.message)
})