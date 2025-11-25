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

async function testEmailManagement() {
  try {
    // Login with test user
    console.log('Logging in...');
    const loginResponse = await api.post('/users/login', {
      email: 'test8@example.com',
      password: 'password123'
    });
    
    console.log('Login successful');
    const userId = loginResponse.data.user.id;
    console.log('User ID:', userId);
    
    // Get inbox emails
    console.log('Checking inbox...');
    const inboxResponse = await api.get('/emails/inbox');
    console.log(`Inbox has ${inboxResponse.data.length} emails`);
    
    if (inboxResponse.data.length > 0) {
      const emailId = inboxResponse.data[0]._id;
      console.log('Testing email management for email ID:', emailId);
      
      // Test marking as read
      console.log('Marking email as read...');
      await api.put(`/emails/${emailId}/read`, { read: true });
      console.log('Email marked as read');
      
      // Verify it's marked as read
      const updatedInbox = await api.get('/emails/inbox');
      const updatedEmail = updatedInbox.data.find(email => email._id === emailId);
      console.log('Email read status:', updatedEmail.read);
      
      // Test marking as unread
      console.log('Marking email as unread...');
      await api.put(`/emails/${emailId}/read`, { read: false });
      console.log('Email marked as unread');
      
      // Verify it's marked as unread
      const updatedInbox2 = await api.get('/emails/inbox');
      const updatedEmail2 = updatedInbox2.data.find(email => email._id === emailId);
      console.log('Email read status:', updatedEmail2.read);
      
      // Test archiving email
      console.log('Archiving email...');
      await api.put(`/emails/${emailId}/archive`);
      console.log('Email archived');
      
      // Verify it's no longer in inbox
      const updatedInbox3 = await api.get('/emails/inbox');
      const archivedEmail = updatedInbox3.data.find(email => email._id === emailId);
      console.log('Email still in inbox:', !!archivedEmail);
      
      // Test restoring email from archive (we'll need to implement this)
      // For now, let's just check that it's in "all mail"
      console.log('Checking all emails...');
      const allEmails = await api.get('/emails');
      const archivedEmailInAll = allEmails.data.find(email => email._id === emailId);
      console.log('Email in all mail:', !!archivedEmailInAll);
      
      // Test deleting email (moving to trash)
      console.log('Updated inbox 3 length:', updatedInbox3.data.length);
      console.log('Updated inbox 3 data:', JSON.stringify(updatedInbox3.data, null, 2));
      
      if (updatedInbox3.data.length > 0) {
        const emailId2 = updatedInbox3.data[0]._id;
        console.log('Deleting email (moving to trash)...');
        await api.delete(`/emails/${emailId2}/trash`);
        console.log('Email moved to trash');
        
        // Verify it's no longer in inbox
        const updatedInbox4 = await api.get('/emails/inbox');
        const deletedEmail = updatedInbox4.data.find(email => email._id === emailId2);
        console.log('Email still in inbox:', !!deletedEmail);
        
        // Verify it's in trash
        console.log('Checking trash...');
        const trashEmails = await api.get('/emails/trash');
        const emailInTrash = trashEmails.data.find(email => email._id === emailId2);
        console.log('Email in trash:', !!emailInTrash);
        
        // Test restoring from trash
        if (emailInTrash) {
          console.log('Restoring email from trash...');
          await api.put(`/emails/${emailId2}/restore`);
          console.log('Email restored from trash');
          
          // Verify it's back in inbox
          const updatedInbox5 = await api.get('/emails/inbox');
          const restoredEmail = updatedInbox5.data.find(email => email._id === emailId2);
          console.log('Email back in inbox:', !!restoredEmail);
        }
      } else {
        console.log('No emails left in inbox to delete');
      }
    }
    
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
    if (error.response) {
      console.error('Error response headers:', error.response.headers);
    }
  }
}

testEmailManagement();