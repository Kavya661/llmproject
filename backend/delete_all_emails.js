const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/emailagent');

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', async function() {
  console.log('Connected to MongoDB');
  
  // Get the Email model
  const Email = require('./models/Email');
  
  try {
    // Delete all emails
    const result = await Email.deleteMany({});
    console.log(`Deleted ${result.deletedCount} emails from the database`);
    
    // Close connection
    mongoose.connection.close();
  } catch (error) {
    console.error('Error deleting emails:', error);
    mongoose.connection.close();
  }
});