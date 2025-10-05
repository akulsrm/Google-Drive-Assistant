/**
 * WhatsApp Google Drive Assistant
 * 
 * Main entry point for the application.
 * This file sets up the server and initializes the components.
 */

const express = require('express');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');

const GoogleDriveHelper = require('./google-drive-helper');
const WhatsAppHandler = require('./whatsapp-handler');
const FileOperations = require('./file-operations');
const AISummaryHelper = require('./ai-summary-helper');

// Load environment variables
dotenv.config();

// Initialize the app
const app = express();
app.use(bodyParser.json());

// Get credentials from environment variables
const driveCredentials = {
  client_id: process.env.GOOGLE_CLIENT_ID,
  client_secret: process.env.GOOGLE_CLIENT_SECRET,
  redirect_uri: process.env.GOOGLE_REDIRECT_URI,
  token: process.env.GOOGLE_TOKEN ? JSON.parse(process.env.GOOGLE_TOKEN) : null
};

const aiApiKey = process.env.OPENAI_API_KEY;

// Initialize components
const driveHelper = new GoogleDriveHelper(driveCredentials);
const fileOperations = new FileOperations(driveHelper);
const aiSummaryHelper = new AISummaryHelper(aiApiKey);
const whatsAppHandler = new WhatsAppHandler(driveCredentials, aiApiKey);

// Set up webhook endpoint for WhatsApp
app.post('/whatsapp-webhook', async (req, res) => {
  await whatsAppHandler.processWebhook(req, res);
});

// Set up OAuth callback endpoint
app.get('/oauth/callback', async (req, res) => {
  const { code } = req.query;
  
  if (!code) {
    return res.status(400).send('Authorization code is missing');
  }
  
  try {
    const tokens = await driveHelper.getToken(code);
    
    // In a production app, you would save these tokens securely
    console.log('Tokens received:', tokens);
    
    res.send('Authorization successful! You can close this window.');
  } catch (error) {
    console.error('Error getting tokens:', error);
    res.status(500).send(`Error: ${error.message}`);
  }
});

// Set up authorization endpoint
app.get('/authorize', (req, res) => {
  const authUrl = driveHelper.getAuthUrl();
  res.redirect(authUrl);
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  
  // If we don't have a token, print the authorization URL
  if (!driveCredentials.token) {
    console.log('Please authorize the app by visiting this URL:');
    console.log(driveHelper.getAuthUrl());
  }
});

module.exports = app;