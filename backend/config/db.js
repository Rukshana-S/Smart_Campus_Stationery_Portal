const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    database: 'smart_campus_db',
    user: 'postgres',
    password: 'rukshu07',
    port: 5432
});

pool.connect()
    .then(async () => {
        console.log('PostgreSQL Connected');
        await pool.query(`
            ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token TEXT;
            ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expiry TIMESTAMP;
        `);
    })
    .catch(err => {
        console.error('PostgreSQL Connection Error:', err.message);
        process.exit(1);
    });

module.exports = pool;
