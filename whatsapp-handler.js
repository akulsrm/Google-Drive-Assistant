/**
 * WhatsApp Message Handler
 * 
 * This file contains functions for processing WhatsApp messages and integrating with Google Drive.
 * It handles command parsing, message formatting, and webhook processing.
 */

const GoogleDriveHelper = require('./google-drive-helper');
const AISummaryHelper = require('./ai-summary-helper');

class WhatsAppHandler {
  constructor(driveCredentials, aiApiKey) {
    this.driveHelper = new GoogleDriveHelper(driveCredentials);
    this.aiSummaryHelper = new AISummaryHelper(aiApiKey);
  }

  /**
   * Process incoming WhatsApp message
   * @param {Object} message - The WhatsApp message object
   * @returns {Promise<Object>} - Response message
   */
  async processMessage(message) {
    const { text, from, mediaUrl, mediaType } = message;
    
    try {
      // Check if this is a command
      if (!text) {
        return { text: "Please send a command with your message." };
      }

      const command = text.trim().split(' ')[0].toUpperCase();
      const params = text.trim().substring(command.length).trim();

      switch (command) {
        case 'LIST':
          return await this.handleListCommand(params);
        case 'DELETE':
          return await this.handleDeleteCommand(params);
        case 'MOVE':
          return await this.handleMoveCommand(params);
        case 'SUMMARY':
          return await this.handleSummaryCommand(params);
        case 'RENAME':
          return await this.handleRenameCommand(params);
        case 'UPLOAD':
          return await this.handleUploadCommand(params, mediaUrl, mediaType);
        default:
          return { text: "Unknown command. Available commands: LIST, DELETE, MOVE, SUMMARY, RENAME, UPLOAD" };
      }
    } catch (error) {
      console.error('Error processing message:', error);
      return { text: `Error: ${error.message}` };
    }
  }

  /**
   * Handle LIST command
   * @param {string} params - Command parameters
   * @returns {Promise<Object>} - Response message
   */
  async handleListCommand(params) {
    if (!params) {
      return { text: "Please specify a folder path. Example: LIST /Documents" };
    }

    try {
      const files = await this.driveHelper.listFiles(params);
      
      if (files.length === 0) {
        return { text: `No files found in ${params}` };
      }

      let response = `Files in ${params}:\n\n`;
      files.forEach(file => {
        const fileType = file.mimeType.includes('folder') ? 'Folder' : 'File';
        const modifiedDate = new Date(file.modifiedTime).toLocaleDateString();
        response += `- ${file.name} (${fileType}) - Modified: ${modifiedDate}\n`;
      });

      return { text: response };
    } catch (error) {
      return { text: `Error listing files: ${error.message}` };
    }
  }

  /**
   * Handle DELETE command
   * @param {string} params - Command parameters
   * @returns {Promise<Object>} - Response message
   */
  async handleDeleteCommand(params) {
    if (!params) {
      return { text: "Please specify a file path. Example: DELETE /Documents/file.pdf" };
    }

    try {
      await this.driveHelper.deleteFile(params);
      return { text: `File ${params} has been deleted successfully.` };
    } catch (error) {
      return { text: `Error deleting file: ${error.message}` };
    }
  }

  /**
   * Handle MOVE command
   * @param {string} params - Command parameters
   * @returns {Promise<Object>} - Response message
   */
  async handleMoveCommand(params) {
    const parts = params.split(' ');
    
    if (parts.length < 2) {
      return { text: "Please specify source and destination paths. Example: MOVE /Documents/file.pdf /Archive" };
    }

    const sourcePath = parts[0];
    const destinationPath = parts[1];

    try {
      await this.driveHelper.moveFile(sourcePath, destinationPath);
      return { text: `File ${sourcePath} has been moved to ${destinationPath} successfully.` };
    } catch (error) {
      return { text: `Error moving file: ${error.message}` };
    }
  }

  /**
   * Handle SUMMARY command
   * @param {string} params - Command parameters
   * @returns {Promise<Object>} - Response message
   */
  async handleSummaryCommand(params) {
    if (!params) {
      return { text: "Please specify a folder path. Example: SUMMARY /Documents" };
    }

    try {
      const files = await this.driveHelper.listFiles(params);
      
      if (files.length === 0) {
        return { text: `No files found in ${params}` };
      }

      // Filter files that can be summarized (PDFs, Docs, TXT)
      const summarizableFiles = files.filter(file => 
        ['application/pdf', 'application/vnd.google-apps.document', 'text/plain'].includes(file.mimeType)
      );

      if (summarizableFiles.length === 0) {
        return { text: `No summarizable files found in ${params}. Only PDF, Google Docs, and TXT files can be summarized.` };
      }

      let response = `Summaries for files in ${params}:\n\n`;
      
      // Process each file for summarization (limit to 3 files to avoid long processing)
      const filesToSummarize = summarizableFiles.slice(0, 3);
      
      for (const file of filesToSummarize) {
        // Download file content
        const fileContent = await this.driveHelper.downloadFile(`${params}/${file.name}`);
        
        // Get summary from AI
        const summary = await this.aiSummaryHelper.summarizeContent(fileContent, file.mimeType);
        
        response += `File: ${file.name}\nSummary: ${summary}\n\n`;
      }

      if (summarizableFiles.length > 3) {
        response += `Note: Only showing summaries for the first 3 files. There are ${summarizableFiles.length - 3} more summarizable files in this folder.`;
      }

      return { text: response };
    } catch (error) {
      return { text: `Error summarizing files: ${error.message}` };
    }
  }

  /**
   * Handle RENAME command
   * @param {string} params - Command parameters
   * @returns {Promise<Object>} - Response message
   */
  async handleRenameCommand(params) {
    const parts = params.split(' ');
    
    if (parts.length < 2) {
      return { text: "Please specify old and new file names. Example: RENAME old_name.pdf new_name.pdf" };
    }

    const oldFileName = parts[0];
    const newFileName = parts[1];

    try {
      await this.driveHelper.renameFile(oldFileName, newFileName);
      return { text: `File ${oldFileName} has been renamed to ${newFileName} successfully.` };
    } catch (error) {
      return { text: `Error renaming file: ${error.message}` };
    }
  }

  /**
   * Handle UPLOAD command
   * @param {string} params - Command parameters
   * @param {string} mediaUrl - URL of the media to upload
   * @param {string} mediaType - Type of the media
   * @returns {Promise<Object>} - Response message
   */
  async handleUploadCommand(params, mediaUrl, mediaType) {
    if (!mediaUrl) {
      return { text: "Please attach a file to upload. Example: Send file + message 'UPLOAD /Documents new_file.pdf'" };
    }

    const parts = params.split(' ');
    
    if (parts.length < 2) {
      return { text: "Please specify destination folder and file name. Example: UPLOAD /Documents new_file.pdf" };
    }

    const folderPath = parts[0];
    const fileName = parts[1];

    try {
      // Download the media from the URL
      const response = await fetch(mediaUrl);
      const fileContent = await response.arrayBuffer();
      
      // Upload to Google Drive
      await this.driveHelper.uploadFile(folderPath, fileName, Buffer.from(fileContent), mediaType);
      
      return { text: `File ${fileName} has been uploaded to ${folderPath} successfully.` };
    } catch (error) {
      return { text: `Error uploading file: ${error.message}` };
    }
  }

  /**
   * Process webhook request
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async processWebhook(req, res) {
    try {
      const { body } = req;
      
      // Process the incoming message
      const response = await this.processMessage({
        text: body.message,
        from: body.from,
        mediaUrl: body.mediaUrl,
        mediaType: body.mediaType
      });
      
      // Send the response back
      res.status(200).json({ success: true, response });
    } catch (error) {
      console.error('Error processing webhook:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = WhatsAppHandler;