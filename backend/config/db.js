const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    database: 'smart_campus_db',
    user: 'postgres',
    password: 'rukshu07',
    port: 5432
});

pool.connect()
    .then(() => console.log('PostgreSQL Connected'))
    .catch(err => {
        console.error('PostgreSQL Connection Error:', err.message);
        process.exit(1);
    });

module.exports = pool;
