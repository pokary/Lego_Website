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

  


//to keep clean setup, drop tables if they exist before creating them (for testing purposes)
await connection.query('DROP TABLE IF EXISTS orders')
await connection.query('DROP TABLE IF EXISTS factoryRequests')
await connection.query('DROP TABLE IF EXISTS insiders')
await connection.query('DROP TABLE IF EXISTS lego_sets')


//=====================Creating tables=====================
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



  //=====================Inserting initial data=====================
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
        ['Lego Evoli', 'Pokemon', 587, 59.99, 'A cute and colorful model of the Evoli from the Pokemon series.', 20],
        ['Millennium Falcon', 'Star Wars', 7541, 849.99, 'Ultimate Collector Series version of Han Solo’s iconic Corellian freighter.', 5],
        ['Hogwarts Castle', 'Harry Potter', 6020, 469.99, 'Microscale replica of Hogwarts School of Witchcraft and Wizardry with towers and chambers.', 8],
        ['Porsche 911 GT3 RS', 'Technic', 2704, 299.99, 'Authentic aerodynamic bodywork, working gearbox, and flat-6 engine with moving pistons.', 12],
        ['Bonsai Tree', 'Botanical Collection', 878, 49.99, 'Build a classic green bonsai or swap in pink cherry blossom frogs for a spring display.', 25],
        ['Medieval Blacksmith', 'Ideas', 2164, 179.99, 'Three-level medieval workshop and living quarters with glowing forge light brick.', 14],
        ['Heartlake City Community Center', 'Friends', 1513, 149.99, 'Modular 4-story community center featuring an art studio, gaming zone, rooftop garden, and greenhouse.', 15],
        ['Autumn’s Horse Stable', 'Friends', 545, 59.99, 'Detailed horse stable playset with two horses, riding accessories, and upstairs living quarters.', 18],
        ['Number Train - Learn To Count', 'Duplo', 23, 19.99, 'Colorful toddler-friendly push train with numbered bricks from 0 to 9 and three figures.', 30],
        ['3in1 Tree House', 'Duplo', 126, 89.99, 'Rebuildable woodland tree house designed for toddlers with slides, a suspension bridge, and woodland animals.', 16],
        ['NINJAGO City Markets', 'Ninjago', 6163, 369.99, 'Four-floor modular cityscape with a working cable car, bakery, dojo, and 21 minifigures.', 7],
        ['Lloyd’s Legendary Dragon', 'Ninjago', 747, 69.99, 'Posable fire-breathing dragon with articulated wings, saddle, and golden ninja minifigures.', 22],

        // Pieces (theme = 'pieces', nbPieces = 1)
        ['Red 2x2 Brick', 'pieces', 1, 0.15, 'Classic bright red 2x2 standard LEGO building brick.', 500],
        ['Black 2x4 Brick', 'pieces', 1, 0.25, 'Standard black 2x4 structural building brick.', 450],
        ['Trans-Clear 1x1 Round Stud', 'pieces', 1, 0.08, 'Transparent 1x1 round plate stud for lights, water, or greebling.', 1000],
        ['Gold 1x1 Round Stud', 'pieces', 1, 0.12, 'Metallic pearl gold 1x1 round stud.', 600],
        ['Red 1x1 Slope (30°)', 'pieces', 1, 0.10, 'Bright red 1x1x2/3 cheese slope for angled detailing.', 750],
        ['Light Bluish Gray 4x6 Plate', 'pieces', 1, 0.35, 'Flat 4x6 structural base plate in light bluish gray.', 300],
        ['Dark Bluish Gray 2x2 Tile', 'pieces', 1, 0.14, 'Smooth studless 2x2 finishing tile.', 550],
        ['Black Technic Friction Pin', 'pieces', 1, 0.06, 'Standard black Technic pin with friction ridges for secure axle and beam connections.', 1200],
        ['Blue Technic 3L Pin', 'pieces', 1, 0.09, 'Long blue 3-module Technic connector pin with friction ridges.', 800],
        ['Red Technic 2L Axle', 'pieces', 1, 0.08, 'Notched red 2-module cross axle for compact Technic mechanisms.', 900]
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





  


  await connection.end()
}

setup().catch((err) => {
  console.error('Erreur lors du setup :', err.message)
})