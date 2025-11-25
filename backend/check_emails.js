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
    // Find all emails
    const emails = await Email.find({});
    console.log('Emails in database:', JSON.stringify(emails, null, 2));
    
    // Close connection
    mongoose.connection.close();
  } catch (error) {
    console.error('Error fetching emails:', error);
    mongoose.connection.close();
  }
});