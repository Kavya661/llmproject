const express = require('express');
const userRoutes = require('./routes/userRoutes');

const app = express();
app.use(express.json());

// Register routes
app.use('/api/users', userRoutes);

// Test route
app.get('/test', (req, res) => {
  res.json({ message: 'Test route working' });
});

app.listen(5002, () => {
  console.log('Test server running on port 5002');
});