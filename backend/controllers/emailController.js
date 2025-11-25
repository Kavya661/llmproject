const Email = require('../models/Email');

// Get draft emails
exports.getDraftEmails = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const { parentId } = req.query; // Get parentId from query parameters
    
    // Build query filter
    const filter = { 
      "sender.email": userEmail,
      isDraft: true,
      deleted: { $ne: true } // Exclude deleted emails
    };
    
    // If parentId is provided, filter by it
    if (parentId) {
      filter.parentId = parentId;
    }
    
    const emails = await Email.find(filter)
      .populate('sender', 'name email')
      .populate('recipients', 'name email')
      .sort({ timestamp: -1 });
    
    res.json(emails);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mock email inbox
exports.getMockInbox = (req, res) => {
  const mockEmails = [
    {
      id: '1',
      sender: { name: 'John Doe', email: 'john@example.com' },
      subject: 'Meeting Tomorrow',
      body: 'Hi, just wanted to confirm our meeting tomorrow at 10am.',
      timestamp: new Date(),
      read: false,
      starred: false
    },
    {
      id: '2',
      sender: { name: 'Jane Smith', email: 'jane@example.com' },
      subject: 'Project Update',
      body: 'Here is the latest update on the project.',
      timestamp: new Date(Date.now() - 86400000), // 1 day ago
      read: true,
      starred: true
    }
  ];
  
  res.json(mockEmails);
};

// Get all emails
exports.getAllEmails = async (req, res) => {
  try {
    const emails = await Email.find({ deleted: { $ne: true } }) // Exclude deleted emails
      .populate('sender', 'name email')
      .populate('recipients', 'name email')
      .sort({ timestamp: -1 });
    
    res.json(emails);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get inbox emails (where the user is a recipient)
exports.getInboxEmails = async (req, res) => {
  try {
    const userEmail = req.user.email;
    console.log('Getting inbox emails for user:', userEmail);
    
    const emails = await Email.find({ 
      "recipients.email": userEmail,
      deleted: { $ne: true }, // Exclude deleted emails
      archived: { $ne: true }, // Exclude archived emails
      isDraft: { $ne: true } // Exclude draft emails
    })
      .populate('sender', 'name email')
      .populate('recipients', 'name email')
      .sort({ timestamp: -1 });
    
    console.log('Found emails:', emails.length);
    res.json(emails);
  } catch (error) {
    console.error('Error in getInboxEmails:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get trash emails
exports.getTrashEmails = async (req, res) => {
  try {
    const userEmail = req.user.email;
    
    const emails = await Email.find({ 
      $or: [
        { "recipients.email": userEmail },
        { "sender.email": userEmail }
      ],
      deleted: true
    })
      .populate('sender', 'name email')
      .populate('recipients', 'name email')
      .sort({ timestamp: -1 });
    
    res.json(emails);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get sent emails (where the user is the sender)
exports.getSentEmails = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const { parentId } = req.query; // Get parentId from query parameters
    
    // Build query filter
    const filter = { 
      "sender.email": userEmail,
      isDraft: false, // Exclude draft emails
      deleted: { $ne: true } // Exclude deleted emails
    };
    
    // If parentId is provided, filter by it
    if (parentId) {
      filter.parentId = parentId;
    }
    
    const emails = await Email.find(filter)
      .populate('sender', 'name email')
      .populate('recipients', 'name email')
      .sort({ timestamp: -1 });
    
    res.json(emails);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get starred emails
exports.getStarredEmails = async (req, res) => {
  try {
    const userEmail = req.user.email;
    
    const emails = await Email.find({ 
      $or: [
        { "recipients.email": userEmail },
        { "sender.email": userEmail }
      ],
      starred: true,
      deleted: { $ne: true } // Exclude deleted emails
    })
    .populate('sender', 'name email')
    .populate('recipients', 'name email')
    .sort({ timestamp: -1 });
    
    res.json(emails);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get email by ID
exports.getEmailById = async (req, res) => {
  try {
    const { id } = req.params;
    const userEmail = req.user.email;
    
    const email = await Email.findById(id)
      .populate('sender', 'name email')
      .populate('recipients', 'name email');
    
    if (!email) {
      return res.status(404).json({ message: 'Email not found' });
    }
    
    // Check if user has access to this email
    const isSender = email.sender.email === userEmail;
    const isRecipient = email.recipients.some(recipient => recipient.email === userEmail);
    
    if (!isSender && !isRecipient) {
      return res.status(403).json({ message: 'Not authorized to access this email' });
    }
    
    res.json(email);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update email read status
exports.updateEmailReadStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { read } = req.body;
    const userEmail = req.user.email;
    
    const email = await Email.findById(id);
    if (!email) {
      return res.status(404).json({ message: 'Email not found' });
    }
    
    // Check if user has access to this email
    const isSender = email.sender.email === userEmail;
    const isRecipient = email.recipients.some(recipient => recipient.email === userEmail);
    
    if (!isSender && !isRecipient) {
      return res.status(403).json({ message: 'Not authorized to update this email' });
    }
    
    email.read = read;
    await email.save();
    
    res.json({ message: 'Email read status updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Archive email
exports.archiveEmail = async (req, res) => {
  try {
    const { id } = req.params;
    const userEmail = req.user.email;
    
    const email = await Email.findById(id);
    if (!email) {
      return res.status(404).json({ message: 'Email not found' });
    }
    
    // Check if user has access to this email
    const isSender = email.sender.email === userEmail;
    const isRecipient = email.recipients.some(recipient => recipient.email === userEmail);
    
    if (!isSender && !isRecipient) {
      return res.status(403).json({ message: 'Not authorized to archive this email' });
    }
    
    email.archived = true;
    await email.save();
    
    res.json({ message: 'Email archived successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Move email to trash
exports.moveEmailToTrash = async (req, res) => {
  try {
    const { id } = req.params;
    const userEmail = req.user.email;
    
    const email = await Email.findById(id);
    if (!email) {
      return res.status(404).json({ message: 'Email not found' });
    }
    
    // Check if user has access to this email
    const isSender = email.sender.email === userEmail;
    const isRecipient = email.recipients.some(recipient => recipient.email === userEmail);
    
    if (!isSender && !isRecipient) {
      return res.status(403).json({ message: 'Not authorized to delete this email' });
    }
    
    email.deleted = true;
    await email.save();
    
    res.json({ message: 'Email moved to trash successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Permanently delete email
exports.permanentlyDeleteEmail = async (req, res) => {
  try {
    const { id } = req.params;
    const userEmail = req.user.email;
    
    const email = await Email.findById(id);
    if (!email) {
      return res.status(404).json({ message: 'Email not found' });
    }
    
    // Check if user has access to this email
    const isSender = email.sender.email === userEmail;
    const isRecipient = email.recipients.some(recipient => recipient.email === userEmail);
    
    if (!isSender && !isRecipient) {
      return res.status(403).json({ message: 'Not authorized to delete this email' });
    }
    
    await Email.findByIdAndDelete(id);
    
    res.json({ message: 'Email permanently deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Restore email from trash
exports.restoreEmail = async (req, res) => {
  try {
    const { id } = req.params;
    const userEmail = req.user.email;
    
    const email = await Email.findById(id);
    if (!email) {
      return res.status(404).json({ message: 'Email not found' });
    }
    
    // Check if user has access to this email
    const isSender = email.sender.email === userEmail;
    const isRecipient = email.recipients.some(recipient => recipient.email === userEmail);
    
    if (!isSender && !isRecipient) {
      return res.status(403).json({ message: 'Not authorized to restore this email' });
    }
    
    email.deleted = false;
    await email.save();
    
    res.json({ message: 'Email restored successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Email summarization
exports.summarizeEmail = async (req, res) => {
  try {
    const { email } = req.body;
    
    // Use AI service to summarize email
    const aiService = require('../services/aiService');
    const summary = await aiService.summarizeEmail(email);
    
    res.json({ summary });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Email categorization
exports.categorizeEmail = async (req, res) => {
  try {
    const { email } = req.body;
    
    // Use AI service to categorize email
    const aiService = require('../services/aiService');
    const category = await aiService.categorizeEmail(email);
    
    res.json({ category });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Action-item extraction
exports.extractActionItems = async (req, res) => {
  try {
    const { email } = req.body;
    
    // Use AI service to extract action items
    const aiService = require('../services/aiService');
    const actionItems = await aiService.extractActionItems(email);
    
    res.json({ actionItems });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Auto-draft replies
exports.draftReply = async (req, res) => {
  try {
    const { email } = req.body;
    
    // Use AI service to generate a draft reply
    const aiService = require('../services/aiService');
    const draftReply = await aiService.draftReply(email);
    
    res.json({ draftReply });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create reply draft for a specific email
exports.createReplyDraft = async (req, res) => {
  try {
    const { emailId } = req.params;
    const { userInstruction } = req.body || {};
    const userEmail = req.user.email;
    const userName = req.user.name;
    
    // Get the original email and its thread
    const originalEmail = await Email.findById(emailId)
      .populate('sender', 'name email')
      .populate('recipients', 'name email');
    
    if (!originalEmail) {
      return res.status(404).json({ message: 'Email not found' });
    }
    
    // Use AI service to generate an intelligent draft reply
    const aiService = require('../services/aiService');
    const aiGeneratedDraft = await aiService.draftReply(originalEmail);
    
    // Create draft email with AI-generated content
    const draftEmail = new Email({
      sender: {
        name: userName,
        email: userEmail
      },
      recipients: [originalEmail.sender], // Reply to sender by default
      subject: aiGeneratedDraft.subject,
      body: aiGeneratedDraft.body,
      isDraft: true,
      read: true // Drafts are considered "read" by default
    });
    
    const savedDraft = await draftEmail.save();
    res.status(201).json(savedDraft);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create draft
exports.createDraft = async (req, res) => {
  try {
    const { subject, body, recipients, parentId } = req.body;
    const userEmail = req.user.email;
    const userName = req.user.name;
    
    const draftEmail = new Email({
      sender: {
        name: userName,
        email: userEmail
      },
      recipients: recipients || [],
      subject: subject || '(No subject)',
      body: body || '',
      parentId: parentId || null, // Add parentId if provided
      isDraft: true,
      read: true // Drafts are considered "read" by default
    });
    
    const savedDraft = await draftEmail.save();
    res.status(201).json(savedDraft);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Start a conversation with a Mistral agent
exports.startAgentConversation = async (req, res) => {
  try {
    const { agentId, inputs } = req.body;
    
    // Use AI service to start agent conversation
    const aiService = require('../services/aiService');
    const response = await aiService.startAgentConversation(agentId, inputs);
    
    res.json(response);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update draft
exports.updateDraft = async (req, res) => {
  try {
    const { id } = req.params;
    const { subject, body, recipients, parentId } = req.body;
    const userEmail = req.user.email;
    
    const draft = await Email.findById(id);
    if (!draft) {
      return res.status(404).json({ message: 'Draft not found' });
    }
    
    if (draft.sender.email !== userEmail) {
      return res.status(403).json({ message: 'Not authorized to update this draft' });
    }
    
    if (!draft.isDraft) {
      return res.status(400).json({ message: 'Email is not a draft' });
    }
    
    draft.subject = subject || draft.subject;
    draft.body = body || draft.body;
    draft.recipients = recipients || draft.recipients;
    // Update parentId if provided
    if (parentId !== undefined) {
      draft.parentId = parentId;
    }
    
    const updatedDraft = await draft.save();
    res.json(updatedDraft);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete draft (move to trash)
exports.deleteDraft = async (req, res) => {
  try {
    const { id } = req.params;
    
    const deletedDraft = await Email.findByIdAndUpdate(
      id,
      { deleted: true },
      { new: true }
    );
    
    if (!deletedDraft) {
      return res.status(404).json({ message: 'Draft not found' });
    }
    
    res.json({ message: 'Draft moved to trash' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Send draft
exports.sendDraft = async (req, res) => {
  try {
    const { id } = req.params;
    const userEmail = req.user.email;
    const userName = req.user.name;
    
    // Find the draft
    const draft = await Email.findById(id);
    if (!draft) {
      return res.status(404).json({ message: 'Draft not found' });
    }
    
    if (draft.sender.email !== userEmail) {
      return res.status(403).json({ message: 'Not authorized to send this draft' });
    }
    
    // Update the draft to mark it as sent (remove draft status)
    const sentEmail = await Email.findByIdAndUpdate(
      id,
      {
        isDraft: false,
        timestamp: new Date()
      },
      { new: true }
    );
    
    res.json({ 
      message: 'Email sent successfully',
      email: sentEmail
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create intelligent draft based on email content
exports.createIntelligentDraft = async (req, res) => {
  try {
    const { emailId } = req.params;
    const userEmail = req.user.email;
    const userName = req.user.name;
    
    // Get the original email
    const originalEmail = await Email.findById(emailId);
    if (!originalEmail) {
      return res.status(404).json({ message: 'Email not found' });
    }
    
    // Use AI service to generate an intelligent draft reply
    const aiService = require('../services/aiService');
    const aiGeneratedDraft = await aiService.draftReply(originalEmail);
    
    // Create draft email with AI-generated content
    const draftEmail = new Email({
      sender: {
        name: userName,
        email: userEmail
      },
      recipients: [originalEmail.sender], // Reply to sender by default
      subject: aiGeneratedDraft.subject,
      body: aiGeneratedDraft.body,
      isDraft: true,
      read: true // Drafts are considered "read" by default
    });
    
    const savedDraft = await draftEmail.save();
    res.status(201).json(savedDraft);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get email thread (both sent and received emails related to a specific email)
exports.getEmailThread = async (req, res) => {
  try {
    const { emailId } = req.params;
    const userEmail = req.user.email;
    
    // Get the original email
    const originalEmail = await Email.findById(emailId);
    if (!originalEmail) {
      return res.status(404).json({ message: 'Email not found' });
    }
    
    // Find all emails in the thread (those with the same parentId or that are the parent)
    const threadEmails = await Email.find({
      $or: [
        { _id: emailId },
        { parentId: emailId },
        { _id: originalEmail.parentId },
        { parentId: originalEmail.parentId }
      ],
      deleted: { $ne: true } // Exclude deleted emails
    })
      .populate('sender', 'name email')
      .populate('recipients', 'name email')
      .sort({ timestamp: 1 }); // Chronological order
    
    res.json(threadEmails);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Auto-categorize all inbox emails
exports.autoCategorizeInbox = async (req, res) => {
  try {
    const userEmail = req.user.email;
    
    // Get all unread emails in the inbox
    const emails = await Email.find({ 
      "recipients.email": userEmail,
      deleted: { $ne: true },
      archived: { $ne: true },
      isDraft: { $ne: true }
    });
    
    // Use AI service to categorize each email
    const aiService = require('../services/aiService');
    
    // Track categorization results
    const results = {
      categorized: 0,
      failed: 0
    };
    
    // Categorize each email
    for (const email of emails) {
      try {
        const category = await aiService.categorizeEmail(email);
        
        // Update the email with the new category
        email.category = category;
        await email.save();
        
        results.categorized++;
      } catch (error) {
        console.error(`Error categorizing email ${email._id}:`, error);
        results.failed++;
      }
    }
    
    res.json({ 
      message: `Categorized ${results.categorized} emails successfully. ${results.failed} emails failed.`, 
      results 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};