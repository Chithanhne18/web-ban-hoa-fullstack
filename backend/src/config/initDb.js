const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Connect to default postgres DB to create the new DB if it doesn't exist
const systemPool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: 'postgres',
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function init() {
  try {
    // 1. Create DB
    console.log('Checking database...');
    const res = await systemPool.query(`SELECT datname FROM pg_catalog.pg_database WHERE datname = '${process.env.DB_NAME}'`);
    if (res.rowCount === 0) {
      console.log(`Creating database ${process.env.DB_NAME}...`);
      await systemPool.query(`CREATE DATABASE ${process.env.DB_NAME}`);
      console.log('Database created.');
    } else {
      console.log('Database already exists.');
    }
    await systemPool.end();

    // 2. Connect to the new DB and execute schema
    const pool = new Pool({
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT,
    });

    console.log('Reading schema.sql...');
    const schemaPath = path.join(__dirname, '../../../database/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log('Executing schema...');
    await pool.query(schemaSql);
    console.log('Schema executed successfully!');
    await pool.end();
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

init();
