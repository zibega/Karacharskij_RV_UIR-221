const express = require('express');
const cors = require('cors');
require('dotenv').config();

const apiRoutes = require('./routes/api');
const adminRoutes = require('./routes/admin');
const productionHandler = require('./routes/production');

const app = express();

app.use(cors());
app.use(express.json());

// Маршруты
app.use('/api', apiRoutes);
app.use('/api/admin', adminRoutes);

// Обработка Production (React статика)
productionHandler(app);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
