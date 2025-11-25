const axios = require('axios');
const { wrapper } = require('axios-cookiejar-support');
const { CookieJar } = require('tough-cookie');

// Create a cookie jar
const cookieJar = new CookieJar();

// Create an instance of axios with cookie jar support
const api = wrapper(axios.create({
  baseURL: 'http://localhost:5001/api',
  withCredentials: true,
  jar: cookieJar
}));

async function testEmailFunctionality() {
  try {
    // Login with test user
    console.log('Logging in...');
    const loginResponse = await api.post('/users/login', {
      email: 'test8@example.com',
      password: 'password123'
    });
    
    console.log('Login successful');
    console.log('Login response data:', loginResponse.data);
    
    const userId = loginResponse.data.user.id;
    console.log('User ID:', userId);
    
    // Send an email
    console.log('Sending email...');
    const sendEmailResponse = await api.post('/users/send-email', {
      senderId: userId,
      recipientEmail: 'test8@example.com',
      subject: 'Test Email',
      body: 'This is a test email to verify inbox functionality.'
    });
    
    console.log('Email sent successfully:', sendEmailResponse.data);
    
    // Check inbox
    console.log('Checking inbox...');
    const inboxResponse = await api.get('/emails/inbox');
    console.log(`Inbox has ${inboxResponse.data.length} emails`);
    console.log('Inbox emails:', inboxResponse.data);
    
    // Check sent emails
    console.log('Checking sent emails...');
    const sentResponse = await api.get('/emails/sent');
    console.log(`Sent folder has ${sentResponse.data.length} emails`);
    console.log('Sent emails:', sentResponse.data);
    
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
    if (error.response) {
      console.error('Error response headers:', error.response.headers);
    }
  }
}

testEmailFunctionality();