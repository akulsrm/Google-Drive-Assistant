# Setup Instructions for WhatsApp Google Drive Assistant

This document provides detailed instructions for setting up and deploying the WhatsApp Google Drive Assistant.

## Prerequisites

- Node.js (v14 or later)
- n8n (v0.214.0 or later)
- Google Cloud Platform account
- WhatsApp Business API account or Twilio account
- OpenAI API key

## Setup Steps

### 1. Google Drive API Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the Google Drive API
4. Create OAuth 2.0 credentials:
   - Application type: Web application
   - Authorized redirect URIs: Add `http://localhost:3000/oauth/callback`
5. Download the credentials JSON file

### 2. OpenAI API Setup

1. Go to [OpenAI](https://platform.openai.com/)
2. Create an account or sign in
3. Navigate to the API keys section
4. Create a new API key

### 3. WhatsApp Integration Setup

#### Option A: Using n8n

1. Install n8n: `npm install n8n -g`
2. Start n8n: `n8n start`
3. Open n8n in your browser (typically at http://localhost:5678)
4. Import the workflow.json file
5. Configure the credentials:
   - Google Drive OAuth2
   - WhatsApp Business API or Twilio
   - OpenAI API

#### Option B: Using the Standalone Application

1. Clone this repository
2. Copy `.env.example` to `.env` and fill in your credentials
3. Install dependencies: `npm install`
4. Start the server: `npm start`
5. Visit the authorization URL printed in the console to authorize the Google Drive access

### 4. Testing the Integration

1. Send a test message to your WhatsApp number:
   - `LIST /` to list files in the root directory
   - `SUMMARY /Documents` to get summaries of files in the Documents folder

## Deployment

### n8n Deployment

1. Set up a server with n8n installed
2. Import the workflow.json file
3. Configure the credentials
4. Activate the workflow

### Standalone Application Deployment

1. Deploy the application to a server (Heroku, AWS, etc.)
2. Set up environment variables with your credentials
3. Ensure the server has HTTPS enabled for secure communication
4. Update the Google OAuth2 redirect URI to your server's URL

## Troubleshooting

- **Authentication Issues**: Ensure your Google Drive credentials are correct and the token is valid
- **WhatsApp Connection Issues**: Verify your WhatsApp Business API or Twilio configuration
- **File Operation Errors**: Check that the file paths are correct and the user has appropriate permissions
- **AI Summarization Errors**: Verify your OpenAI API key and check the file formats being summarized