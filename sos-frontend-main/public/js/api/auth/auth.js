/**
 * AUTHENTICATION API
 * This file handles all authentication-related API calls
 * 
 * Functions:
 * - login: Sign in existing user
 * - register: Create new user account
 * - logout: Clear user session
 * - getCurrentUser: Get logged-in user data
 * 
 * Note: Uses apiClient (from apiclient.js) to make HTTP requests
 */

const authAPI = {
  /**
   * LOGIN - Sign in existing user
   * @param {object} credentials - { email, password }
   * @returns {Promise} - Response with token and user data
   */
  login: async (credentials) => {
    try {
      // Send POST request to login endpoint
      const response = await apiClient.post(`${API_CONFIG.ENDPOINTS.AUTH_LOGIN}`, credentials);
      console.log("Login response:", response);

      // Different backends return token with different field names
      // Check all possible field names
      const token =
        response.token ||
        response.accessToken ||
        response.access_token ||
        response.jwt;

      // If token exists, save it for future requests
      if (token) {
        apiClient.setToken(token);
        console.log("Token stored:", token);
      } else {
        console.warn("No token found in response:", response);
      }

      // Extract user data from response (different backends structure it differently)
      const user = response.user || response.data || response;
      
      // If user data exists, save it to localStorage
      if (user && (user.id || user._id || user.email)) {
        localStorage.setItem("user", JSON.stringify(user));
        console.log("User stored:", user);
      }

      return response;
    } catch (error) {
      console.error("Login error:", error);
      throw error; // Pass error to login.js to show error message
    }
  },

  /**
   * REGISTER - Create new user account
   * @param {object} userData - { first_name, last_name, email, password }
   * @returns {Promise} - Response with token and user data
   */
  register: async (userData) => {
    try {
      // Send POST request to register endpoint
      const response = await apiClient.post(`${API_CONFIG.ENDPOINTS.AUTH_REGISTER}`, userData);
      console.log("Register response:", response);

      // Different backends return token with different field names
      // Check all possible field names
      const token =
        response.token ||
        response.accessToken ||
        response.access_token ||
        response.jwt;

      // If token exists, save it for future requests
      if (token) {
        apiClient.setToken(token);
        console.log("Token stored:", token);
      } else {
        console.warn("No token found in response:", response);
      }

      // Extract user data from response (different backends structure it differently)
      const user = response.user || response.data || response;
      
      // If user data exists, save it to localStorage
      if (user && (user.id || user._id || user.email)) {
        localStorage.setItem("user", JSON.stringify(user));
        console.log("User stored:", user);
      }

      return response;
    } catch (error) {
      console.error("Registration error:", error);
      throw error; // Pass error to register.js to show error message
    }
  },

  /**
   * GET CURRENT USER - Retrieve logged-in user data from localStorage
   * @returns {object|null} - User object if logged in, null otherwise
   */
  getCurrentUser: () => {
    const token = apiClient.getToken();
    if (!token) return null;

    try {
      const user = localStorage.getItem("user");
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error("Error getting current user:", error);
      return null;
    }
  },

  /**
   * FETCH PROFILE - Retrieve the logged-in user from the backend
   */
  fetchProfile: async () => {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.AUTH_ME);
      const user = response.user || response;
      if (user && (user.id || user.email)) {
        localStorage.setItem("user", JSON.stringify(user));
      }
      return user;
    } catch (error) {
      console.error("Error fetching profile:", error);
      throw error;
    }
  },

  /**
   * LOGOUT - Clear user session and notify backend
   */
  logout: async () => {
    try {
      await apiClient.post(API_CONFIG.ENDPOINTS.AUTH_LOGOUT, {});
    } catch (error) {
      console.warn("Logout API error:", error);
    }

    apiClient.setToken(null);
    localStorage.removeItem("user");
  },
};
