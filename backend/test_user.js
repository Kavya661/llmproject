const mongoose = require('mongoose');
const User = require('./models/User');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/emailagent')
.then(async () => {
  console.log('Connected to MongoDB');
  
  try {
    // Create a test user
    const user = new User({
      name: 'Test User',
      email: 'test8@example.com',
      password: 'password123',
      isVerified: true
    });
    
    console.log('Saving user...');
    const savedUser = await user.save();
    console.log('User saved:', savedUser._id);
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
    mongoose.connection.close();
  }
});