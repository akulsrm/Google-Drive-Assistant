/**
 * File Operations Module
 * 
 * This module provides functions for handling file operations in Google Drive
 * through the WhatsApp interface.
 */

const path = require('path');
const mime = require('mime-types');

class FileOperations {
  constructor(driveHelper) {
    this.driveHelper = driveHelper;
  }

  /**
   * Parse a file path to extract folder path and file name
   * @param {string} filePath - The full file path
   * @returns {Object} - Object containing folder path and file name
   */
  parseFilePath(filePath) {
    // Remove leading slash if present
    const normalizedPath = filePath.startsWith('/') ? filePath.substring(1) : filePath;
    
    // Split the path into components
    const pathComponents = normalizedPath.split('/');
    
    // The last component is the file name
    const fileName = pathComponents.pop();
    
    // The rest is the folder path
    const folderPath = '/' + pathComponents.join('/');
    
    return { folderPath, fileName };
  }

  /**
   * List files in a folder
   * @param {string} folderPath - The folder path
   * @returns {Promise<Array>} - Array of file objects
   */
  async listFiles(folderPath) {
    try {
      const files = await this.driveHelper.listFiles(folderPath);
      
      // Format the file list for display
      return files.map(file => ({
        name: file.name,
        type: file.mimeType.includes('folder') ? 'Folder' : 'File',
        size: file.size ? `${Math.round(file.size / 1024)} KB` : 'N/A',
        modifiedTime: new Date(file.modifiedTime).toLocaleString()
      }));
    } catch (error) {
      throw new Error(`Failed to list files: ${error.message}`);
    }
  }

  /**
   * Delete a file
   * @param {string} filePath - The file path
   * @returns {Promise<boolean>} - Success status
   */
  async deleteFile(filePath) {
    try {
      await this.driveHelper.deleteFile(filePath);
      return true;
    } catch (error) {
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  }

  /**
   * Move a file to another folder
   * @param {string} sourcePath - The source file path
   * @param {string} destinationPath - The destination folder path
   * @returns {Promise<Object>} - Moved file info
   */
  async moveFile(sourcePath, destinationPath) {
    try {
      const { fileName } = this.parseFilePath(sourcePath);
      const result = await this.driveHelper.moveFile(sourcePath, destinationPath);
      
      return {
        name: result.name,
        newPath: `${destinationPath}/${fileName}`
      };
    } catch (error) {
      throw new Error(`Failed to move file: ${error.message}`);
    }
  }

  /**
   * Rename a file
   * @param {string} filePath - The file path
   * @param {string} newName - The new file name
   * @returns {Promise<Object>} - Renamed file info
   */
  async renameFile(filePath, newName) {
    try {
      const { folderPath } = this.parseFilePath(filePath);
      const result = await this.driveHelper.renameFile(filePath, newName);
      
      return {
        oldName: path.basename(filePath),
        newName: result.name,
        path: folderPath
      };
    } catch (error) {
      throw new Error(`Failed to rename file: ${error.message}`);
    }
  }

  /**
   * Upload a file to a folder
   * @param {string} folderPath - The destination folder path
   * @param {string} fileName - The file name
   * @param {Buffer} fileContent - The file content
   * @returns {Promise<Object>} - Uploaded file info
   */
  async uploadFile(folderPath, fileName, fileContent) {
    try {
      // Determine MIME type from file extension
      const mimeType = mime.lookup(fileName) || 'application/octet-stream';
      
      const result = await this.driveHelper.uploadFile(folderPath, fileName, fileContent, mimeType);
      
      return {
        name: result.name,
        path: `${folderPath}/${fileName}`,
        link: result.webViewLink
      };
    } catch (error) {
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  /**
   * Format file list as a message
   * @param {Array} files - Array of file objects
   * @param {string} folderPath - The folder path
   * @returns {string} - Formatted message
   */
  formatFileListMessage(files, folderPath) {
    if (files.length === 0) {
      return `No files found in ${folderPath}`;
    }
    
    let message = `Files in ${folderPath}:\n\n`;
    
    files.forEach(file => {
      message += `- ${file.name} (${file.type})\n`;
      message += `  Size: ${file.size}, Modified: ${file.modifiedTime}\n`;
    });
    
    return message;
  }
}

module.exports = FileOperations;