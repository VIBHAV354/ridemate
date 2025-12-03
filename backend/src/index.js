const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const rideRoutes = require('./routes/rides');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('Ride sharing API running'));

app.use('/auth', authRoutes);
app.use('/rides', rideRoutes);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
