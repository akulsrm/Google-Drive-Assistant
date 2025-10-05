/**
 * Google Drive Helper Functions
 * 
 * This file contains helper functions for interacting with the Google Drive API.
 * It handles authentication, file operations, and path resolution.
 */

const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

// OAuth2 configuration
const SCOPES = [
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/drive.metadata.readonly'
];

class GoogleDriveHelper {
  constructor(credentials) {
    this.credentials = credentials;
    this.auth = this.authorize();
    this.drive = google.drive({ version: 'v3', auth: this.auth });
  }

  /**
   * Authorize with Google Drive API using OAuth2
   */
  authorize() {
    const { client_id, client_secret, redirect_uri } = this.credentials;
    const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uri);

    // Check if we have a token
    if (this.credentials.token) {
      oAuth2Client.setCredentials(this.credentials.token);
    }

    return oAuth2Client;
  }

  /**
   * Generate an authentication URL for the user to authorize the app
   */
  getAuthUrl() {
    return this.auth.generateAuthUrl({
      access_type: 'offline',
      scope: SCOPES,
    });
  }

  /**
   * Exchange authorization code for tokens
   * @param {string} code - The authorization code
   */
  async getToken(code) {
    const { tokens } = await this.auth.getToken(code);
    this.auth.setCredentials(tokens);
    return tokens;
  }

  /**
   * Get a file or folder ID from a path
   * @param {string} filePath - The path to resolve
   * @returns {Promise<string>} - The file or folder ID
   */
  async getIdFromPath(filePath) {
    // Remove leading slash if present
    filePath = filePath.startsWith('/') ? filePath.substring(1) : filePath;
    
    // Split the path into components
    const pathComponents = filePath.split('/');
    
    // Start from the root of the drive
    let parentId = 'root';
    let currentId = parentId;
    
    // Traverse the path
    for (const component of pathComponents) {
      if (!component) continue;
      
      const query = `'${parentId}' in parents and name = '${component}' and trashed = false`;
      const response = await this.drive.files.list({
        q: query,
        fields: 'files(id, name, mimeType)',
        spaces: 'drive'
      });
      
      const files = response.data.files;
      if (files.length === 0) {
        throw new Error(`Path component not found: ${component}`);
      }
      
      currentId = files[0].id;
      parentId = currentId;
    }
    
    return currentId;
  }

  /**
   * List files in a folder
   * @param {string} folderPath - The folder path
   * @returns {Promise<Array>} - List of files
   */
  async listFiles(folderPath) {
    const folderId = await this.getIdFromPath(folderPath);
    
    const response = await this.drive.files.list({
      q: `'${folderId}' in parents and trashed = false`,
      fields: 'files(id, name, mimeType, size, modifiedTime)',
      spaces: 'drive'
    });
    
    return response.data.files;
  }

  /**
   * Delete a file
   * @param {string} filePath - The file path
   * @returns {Promise<boolean>} - Success status
   */
  async deleteFile(filePath) {
    const fileId = await this.getIdFromPath(filePath);
    
    await this.drive.files.delete({
      fileId: fileId
    });
    
    return true;
  }

  /**
   * Move a file to another folder
   * @param {string} sourcePath - The source file path
   * @param {string} destinationPath - The destination folder path
   * @returns {Promise<Object>} - Updated file metadata
   */
  async moveFile(sourcePath, destinationPath) {
    const fileId = await this.getIdFromPath(sourcePath);
    const file = await this.drive.files.get({
      fileId: fileId,
      fields: 'parents'
    });
    
    const destinationFolderId = await this.getIdFromPath(destinationPath);
    const previousParents = file.data.parents.join(',');
    
    const updatedFile = await this.drive.files.update({
      fileId: fileId,
      addParents: destinationFolderId,
      removeParents: previousParents,
      fields: 'id, name, parents'
    });
    
    return updatedFile.data;
  }

  /**
   * Rename a file
   * @param {string} filePath - The file path
   * @param {string} newName - The new file name
   * @returns {Promise<Object>} - Updated file metadata
   */
  async renameFile(filePath, newName) {
    const fileId = await this.getIdFromPath(filePath);
    
    const updatedFile = await this.drive.files.update({
      fileId: fileId,
      resource: {
        name: newName
      },
      fields: 'id, name'
    });
    
    return updatedFile.data;
  }

  /**
   * Upload a file to a folder
   * @param {string} folderPath - The destination folder path
   * @param {string} fileName - The file name
   * @param {Buffer|Stream} fileContent - The file content
   * @param {string} mimeType - The file MIME type
   * @returns {Promise<Object>} - Uploaded file metadata
   */
  async uploadFile(folderPath, fileName, fileContent, mimeType) {
    const folderId = await this.getIdFromPath(folderPath);
    
    const fileMetadata = {
      name: fileName,
      parents: [folderId]
    };
    
    const media = {
      mimeType: mimeType,
      body: fileContent
    };
    
    const response = await this.drive.files.create({
      resource: fileMetadata,
      media: media,
      fields: 'id, name, webViewLink'
    });
    
    return response.data;
  }

  /**
   * Download a file
   * @param {string} filePath - The file path
   * @returns {Promise<Buffer>} - The file content
   */
  async downloadFile(filePath) {
    const fileId = await this.getIdFromPath(filePath);
    
    const response = await this.drive.files.get({
      fileId: fileId,
      alt: 'media'
    }, { responseType: 'arraybuffer' });
    
    return Buffer.from(response.data);
  }

  /**
   * Get file metadata
   * @param {string} filePath - The file path
   * @returns {Promise<Object>} - The file metadata
   */
  async getFileMetadata(filePath) {
    const fileId = await this.getIdFromPath(filePath);
    
    const response = await this.drive.files.get({
      fileId: fileId,
      fields: 'id, name, mimeType, size, modifiedTime, webViewLink'
    });
    
    return response.data;
  }
}

module.exports = GoogleDriveHelper;