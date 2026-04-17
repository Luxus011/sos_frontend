/**
 * LOGIN PAGE
 * This file handles user login functionality
 * 
 * Flow:
 * 1. User fills email and password
 * 2. Form submits to backend API
 * 3. If successful: save token and redirect to dashboard
 * 4. If failed: show error message
 */

// Wait for page to fully load before running code
document.addEventListener("DOMContentLoaded", () => {
  // Get references to HTML elements
  const loginForm = document.getElementById("loginForm");
  const errorMessage = document.getElementById("errorMessage");

  // Listen for form submission
  loginForm.addEventListener("submit", async (e) => {
    // Prevent default form submission (page reload)
    e.preventDefault();

    // Hide any previous error messages
    errorMessage.classList.add("hidden");

    // Get user input from form fields
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
      // Disable submit button to prevent double-clicking
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = "Signing in...";

      // Call API to login (authAPI is from auth.js)
      const response = await authAPI.login({ email, password });
      
      // Debug logs to verify data is saved
      console.log("Login successful! Response:", response);
      console.log("Token in localStorage:", localStorage.getItem("authToken"));
      console.log("User in localStorage:", localStorage.getItem("user"));

      // Save user data to localStorage (backup, auth.js already does this)
      if (response.user) {
        localStorage.setItem("user", JSON.stringify(response.user));
      }

      // Wait 500ms to show "Signing in..." message
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Redirect to dashboard page
      window.location.href = "/pages/dashboard.html";
    } catch (error) {
      // If login fails, show error message to user
      const backendError =
        error.message === 'Failed to fetch'
          ? 'Impossible de joindre le serveur backend. Vérifie que npm start est lancé et que tu utilises http://localhost:5050'
          : error.message || 'Login failed. Please check your credentials.';

      errorMessage.textContent = backendError;
      errorMessage.classList.remove('hidden');

      // Re-enable submit button so user can try again
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Sign in';
    }
  });
});
