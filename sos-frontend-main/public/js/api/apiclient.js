/**
 * API CLIENT
 * This is a reusable class for making HTTP requests to the backend API
 * 
 * Features:
 * - Handles authentication tokens automatically
 * - Provides simple methods: get(), post(), put(), delete()
 * - Stores token in memory and localStorage
 * - Adds Authorization header to all requests
 */

// Generic API client for making requests
class ApiClient {
  constructor(baseURL) {
    this.baseURL = baseURL; // Base URL for all API requests (e.g., http://localhost:3000/api)
    this.token = null; // Store authentication token in memory
  }

  /**
   * Save authentication token
   * @param {string} token - JWT token from login/register
   */
  setToken(token) {
    this.token = token; // Store in memory
    
    // Also save to localStorage so it persists after page reload
    if (token) {
      localStorage.setItem("authToken", token);
    } else {
      localStorage.removeItem("authToken");
    }
  }

  /**
   * Get current authentication token
   * @returns {string|null} - Token if exists, null otherwise
   */
  getToken() {
    // Try to get from memory first (faster), then localStorage (persistent)
    return this.token || localStorage.getItem("authToken");
  }

  /**
   * Make HTTP request to API
   * @param {string} endpoint - API endpoint (e.g., '/auth/login')
   * @param {object} options - Fetch options (method, body, headers, etc.)
   * @returns {Promise} - Response data as JSON
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`; // Build full URL
    const token = this.getToken(); // Get auth token if exists

    // Configure request headers
    const config = {
      headers: {
        "Content-Type": "application/json", // Tell server we're sending JSON
        ...(token && { Authorization: `Bearer ${token}` }), // Add token if logged in
        ...options.headers, // Allow custom headers
      },
      ...options, // Include method, body, etc.
    };

    try {
      // Make the HTTP request
      const response = await fetch(url, config);

      // Check if request was successful (status 200-299)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Parse and return JSON response
      return await response.json();
    } catch (error) {
      console.error("API Error:", error);
      throw error; // Re-throw so caller can handle it
    }
  }

  /**
   * GET request - for fetching data
   * @param {string} endpoint - API endpoint
   * @param {object} options - Additional options
   */
  get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: "GET" });
  }

  /**
   * POST request - for creating data
   * @param {string} endpoint - API endpoint
   * @param {object} data - Data to send in request body
   * @param {object} options - Additional options
   */
  post(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: "POST",
      body: JSON.stringify(data), // Convert JS object to JSON string
    });
  }

  /**
   * PUT request - for updating data
   * @param {string} endpoint - API endpoint
   * @param {object} data - Data to send in request body
   * @param {object} options - Additional options
   */
  put(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: "PUT",
      body: JSON.stringify(data), // Convert JS object to JSON string
    });
  }

  /**
   * DELETE request - for deleting data
   * @param {string} endpoint - API endpoint
   * @param {object} options - Additional options
   */
  delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: "DELETE" });
  }
}

// Create a single instance to use throughout the app
// API_CONFIG.BASE_URL comes from config.js
const apiClient = new ApiClient(API_CONFIG.BASE_URL);
