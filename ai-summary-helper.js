/**
 * AI Summary Helper
 * 
 * This module provides functions for summarizing document content using AI models.
 * It supports PDF, Google Docs, and text files.
 */

const { Configuration, OpenAIApi } = require('openai');
const pdf = require('pdf-parse');

class AISummaryHelper {
  constructor(apiKey, model = 'gpt-4') {
    this.configuration = new Configuration({ apiKey });
    this.openai = new OpenAIApi(this.configuration);
    this.model = model;
  }

  /**
   * Summarize content using AI
   * @param {Buffer} fileContent - The file content
   * @param {string} mimeType - The file MIME type
   * @returns {Promise<string>} - The summary
   */
  async summarizeContent(fileContent, mimeType) {
    try {
      // Extract text from the file based on its type
      const text = await this.extractText(fileContent, mimeType);
      
      if (!text || text.trim().length === 0) {
        return "No text content found to summarize.";
      }
      
      // Truncate text if it's too long (token limits)
      const truncatedText = this.truncateText(text, 4000);
      
      // Generate summary using OpenAI
      const summary = await this.generateSummary(truncatedText);
      
      return summary;
    } catch (error) {
      console.error('Error summarizing content:', error);
      return `Error generating summary: ${error.message}`;
    }
  }

  /**
   * Extract text from file content based on MIME type
   * @param {Buffer} fileContent - The file content
   * @param {string} mimeType - The file MIME type
   * @returns {Promise<string>} - The extracted text
   */
  async extractText(fileContent, mimeType) {
    switch (mimeType) {
      case 'application/pdf':
        return await this.extractTextFromPdf(fileContent);
      case 'application/vnd.google-apps.document':
        return await this.extractTextFromGoogleDoc(fileContent);
      case 'text/plain':
        return fileContent.toString('utf-8');
      default:
        throw new Error(`Unsupported file type: ${mimeType}`);
    }
  }

  /**
   * Extract text from PDF
   * @param {Buffer} pdfBuffer - The PDF content
   * @returns {Promise<string>} - The extracted text
   */
  async extractTextFromPdf(pdfBuffer) {
    try {
      const data = await pdf(pdfBuffer);
      return data.text;
    } catch (error) {
      throw new Error(`Failed to extract text from PDF: ${error.message}`);
    }
  }

  /**
   * Extract text from Google Doc
   * @param {Buffer} docBuffer - The Google Doc content
   * @returns {Promise<string>} - The extracted text
   */
  async extractTextFromGoogleDoc(docBuffer) {
    // Google Docs are already in text format when downloaded via API
    return docBuffer.toString('utf-8');
  }

  /**
   * Truncate text to a maximum length
   * @param {string} text - The text to truncate
   * @param {number} maxLength - The maximum length
   * @returns {string} - The truncated text
   */
  truncateText(text, maxLength) {
    if (text.length <= maxLength) {
      return text;
    }
    
    // Try to truncate at a sentence boundary
    const truncated = text.substring(0, maxLength);
    const lastPeriod = truncated.lastIndexOf('.');
    
    if (lastPeriod > maxLength * 0.75) {
      return truncated.substring(0, lastPeriod + 1);
    }
    
    return truncated;
  }

  /**
   * Generate summary using OpenAI
   * @param {string} text - The text to summarize
   * @returns {Promise<string>} - The summary
   */
  async generateSummary(text) {
    const prompt = `Please provide a concise summary of the following document, highlighting the key points and main ideas:\n\n${text}`;
    
    const response = await this.openai.createCompletion({
      model: this.model,
      prompt: prompt,
      max_tokens: 500,
      temperature: 0.5,
    });
    
    return response.data.choices[0].text.trim();
  }
}

module.exports = AISummaryHelper;