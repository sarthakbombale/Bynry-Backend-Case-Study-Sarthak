const express = require('express');
const dotenv = require('dotenv');
const alertRoutes = require('./routes/alertRoutes');

dotenv.config();
const app = express();
app.use(express.json());
app.use('/api/companies', alertRoutes);

app.get('/', (req, res) => {
    res.json({ message: "StockFlow API is online", candidate: "Sarthak Bombale" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});