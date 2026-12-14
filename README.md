# Lego Website

A full-stack web application for managing a Lego store, including user accounts, orders, stock management, and factory restock requests.

## Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher recommended)
- MySQL Server
- npm (comes with Node.js)

## Installation

### 1. Backend Setup

1. Navigate to the `backend` folder:
   ```bash
   cd backend
2. Install the dependencies:
    npm install
3. Create your environment file:

    Copy .env.example to .env

    Fill in your MySQL credentials in the .env file:
        DB_HOST=127.0.0.1
        DB_PORT=3306
        DB_USER=root
        DB_PASSWORD=your_password_here
4. Initialize the database (creates tables and inserts test data):
    node setup-db.js
5. Start the backend server:
    node server.js

### 2.Frontend Setup

1. Open a new terminal and go to the project root.
2. Install the dependencies: 
    npm install 
3. Start the development server: 
    npm run dev
The application will be available at http://localhost:5173

Test accounts : 

Admin	marie.smith@example.com	password456	
Customer	alex.doe@example.com	password123


### Features 

User authentication (Sign Up / Log In)

Role-based access (Customer / Admin)

Product catalog with theme filtering

Order placement

Stock verification and automatic factory restock requests

Admin dashboard: manage deliveries, update order statuses, request extra stock

Simulated time progression for deliveries