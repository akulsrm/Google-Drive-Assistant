# WhatsApp Google Drive Assistant - Usage Guide

This guide explains how to use the WhatsApp Google Drive Assistant to manage your Google Drive files through WhatsApp messages.

## Available Commands

### LIST Command
Lists files in a specified folder.

**Format:** `LIST /FolderName`

**Examples:**
- `LIST /` - Lists files in the root directory
- `LIST /Documents` - Lists files in the Documents folder
- `LIST /Work/Projects` - Lists files in a nested folder

### DELETE Command
Deletes a specified file.

**Format:** `DELETE /FolderName/file.pdf`

**Examples:**
- `DELETE /old_report.pdf` - Deletes a file in the root directory
- `DELETE /Documents/notes.txt` - Deletes a file in the Documents folder

### MOVE Command
Moves a file from one folder to another.

**Format:** `MOVE /SourceFolder/file.pdf /DestinationFolder`

**Examples:**
- `MOVE /quarterly_report.pdf /Archive` - Moves a file to the Archive folder
- `MOVE /Documents/draft.docx /Work/Final` - Moves a file from Documents to Work/Final

### SUMMARY Command
Generates AI-powered summaries of files in a folder.

**Format:** `SUMMARY /FolderName`

**Examples:**
- `SUMMARY /Reports` - Summarizes files in the Reports folder
- `SUMMARY /Work/Documents` - Summarizes files in a nested folder

### RENAME Command
Renames a file.

**Format:** `RENAME old_name.pdf new_name.pdf`

**Examples:**
- `RENAME draft_v1.docx final_version.docx` - Renames a file
- `RENAME /Reports/old.pdf /Reports/new.pdf` - Renames a file with path

### UPLOAD Command
Uploads a file to a specified folder. Send this command along with the file attachment.

**Format:** `UPLOAD /FolderName new_file.pdf`

**Examples:**
- `UPLOAD /Reports quarterly_report.pdf` - Uploads the attached file to the Reports folder
- `UPLOAD /Work/Documents meeting_notes.docx` - Uploads to a nested folder

## Tips and Best Practices

1. **Folder Paths:**
   - Always start folder paths with a forward slash (/)
   - Use the correct capitalization for folder names
   - For nested folders, use the format `/ParentFolder/ChildFolder`

2. **File Operations:**
   - Make sure you have the necessary permissions for the files you're trying to access
   - Double-check file names and paths before performing delete or move operations
   - When uploading files, ensure the file type is supported

3. **AI Summaries:**
   - The SUMMARY command works best with text-based files (PDF, TXT, DOC)
   - Summaries are limited to the first few pages of very large documents
   - For best results, use specific folders with related content

4. **Troubleshooting:**
   - If a command fails, check the spelling and format
   - Ensure the file or folder exists before trying to access it
   - If you receive an error message, it will explain what went wrong

## Examples of Complete Workflows

### Organizing Reports

1. Upload a new report:
   - Send the report file with message: `UPLOAD /Reports Q2_Report.pdf`

2. List all reports to verify upload:
   - Send: `LIST /Reports`

3. Get summaries of all reports:
   - Send: `SUMMARY /Reports`

4. Move old reports to archive:
   - Send: `MOVE /Reports/Q1_Report.pdf /Archive`

### Document Collaboration

1. Upload a draft document:
   - Send the document with message: `UPLOAD /Drafts project_proposal.docx`

2. Rename the document after review:
   - Send: `RENAME /Drafts/project_proposal.docx project_proposal_final.docx`

3. Move the final document to the appropriate folder:
   - Send: `MOVE /Drafts/project_proposal_final.docx /Projects/Active`