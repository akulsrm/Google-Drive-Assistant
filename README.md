# WhatsApp Google Drive Assistant

This tool allows users to interact with their Google Drive through WhatsApp messages. Users can perform various file operations and get AI-powered summaries of documents.

## Features

- **WhatsApp Commands**:
  - `LIST /FolderName` - Lists files in a folder
  - `DELETE /FolderName/file.pdf` - Deletes a file
  - `MOVE /FolderName/file.pdf /Archive` - Moves a file to another folder
  - `SUMMARY /FolderName` - Summarizes files in a folder (AI-powered)
  - `RENAME file.pdf NewFileName.pdf` - Renames a file
  - `UPLOAD /FolderName new_file.pdf` - Upload a file to a specific folder (send file + command)

- **Google Drive Integration**:
  - OAuth2-based authentication
  - Support for read, write, delete, move, rename, and upload operations

- **AI Summary**:
  - Summarizes content of PDFs, Docs, and TXT files using GPT/Claude

## Setup Instructions

1. Install n8n: `npm install n8n -g`
2. Import the workflow.json file into your n8n instance
3. Configure the following credentials:
   - Google Drive OAuth2
   - WhatsApp Business API or Twilio
   - OpenAI API or Claude API for summarization
4. Activate the workflow

## Usage Examples

- To list files: Send `LIST /Documents` to see all files in your Documents folder
- To delete a file: Send `DELETE /Reports/old_report.pdf` to remove that file
- To move a file: Send `MOVE /Reports/quarterly.pdf /Archive` to move the file to Archive folder
- To get summaries: Send `SUMMARY /Reports` to get AI-generated summaries of all files in Reports
- To rename a file: Send `RENAME old_name.pdf new_name.pdf`
- To upload a file: Attach a file and send `UPLOAD /Reports new_report.pdf`

## Requirements

- n8n instance (v0.214.0 or later)
- Google Drive API credentials
- WhatsApp Business API or Twilio account
- OpenAI API key or Claude API key