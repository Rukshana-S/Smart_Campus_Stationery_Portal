const express = require('express');
const dotenv  = require('dotenv');
const cors    = require('cors');
const path    = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

require('./config/db');

const app = express();
app.use(express.json());
app.use(cors());

app.use('/api/auth',       require('./routes/authRoutes'));
app.use('/api/items',      require('./routes/items'));
app.use('/api/requests',   require('./routes/requestRoutes'));
app.use('/api/balance',    require('./routes/balanceRoutes'));
app.use('/api/users',      require('./routes/userRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/analytics',  require('./routes/analyticsRoutes'));

app.get('/', (req, res) => res.send('Smart Campus Stationery Portal API'));

const { notFound, errorHandler } = require('./middleware/errorMiddleware');
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
