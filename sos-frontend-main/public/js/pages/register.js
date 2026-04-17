/**
 * REGISTER PAGE
 * This file handles new user registration
 * 
 * Flow:
 * 1. User fills in first name, last name, email, password
 * 2. Validate password matches confirmation
 * 3. Send data to backend API
 * 4. If successful: save token and redirect to dashboard
 * 5. If failed: show error message
 */

// Wait for page to fully load before running code
document.addEventListener("DOMContentLoaded", () => {
  // Get references to HTML elements
  const registerForm = document.getElementById("registerForm");
  const errorMessage = document.getElementById("errorMessage");
  const successMessage = document.getElementById("successMessage");

  // Listen for form submission
  registerForm.addEventListener("submit", async (e) => {
    // Prevent default form submission (page reload)
    e.preventDefault();

    // Hide any previous messages
    errorMessage.classList.add("hidden");
    successMessage.classList.add("hidden");

    // Get user input from form fields
    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    console.log("Form data captured:", {
      firstName,
      lastName,
      email,
      password,
    });

    // VALIDATION 1: Check if passwords match
    if (password !== confirmPassword) {
      errorMessage.textContent = "Passwords do not match";
      errorMessage.classList.remove("hidden");
      return; // Stop here, don't submit
    }

    // VALIDATION 2: Check password length
    if (password.length < 6) {
      errorMessage.textContent = "Password must be at least 6 characters long";
      errorMessage.classList.remove("hidden");
      return; // Stop here, don't submit
    }

    try {
      // Disable submit button to prevent double-clicking
      const submitBtn = registerForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = "Creating account...";

      // Prepare data for API (backend expects snake_case)
      const registerData = {
        first_name: firstName,
        last_name: lastName,
        email,
        password,
      };

      console.log("Sending registration data:", registerData);

      // Call API to register (authAPI is from auth.js)
      const response = await authAPI.register(registerData);

      // Save user data to localStorage
      if (response.user) {
        localStorage.setItem("user", JSON.stringify(response.user));
      }

      // Show success message to user
      successMessage.textContent =
        "Account created successfully! Redirecting...";
      successMessage.classList.remove("hidden");

      // Wait 2 seconds, then redirect to dashboard
      setTimeout(() => {
        window.location.href = "/pages/dashboard.html";
      }, 2000);
    } catch (error) {
      // If registration fails, show error message to user
      const backendError =
        error.message === 'Failed to fetch'
          ? 'Impossible de joindre le serveur backend. Vérifie que npm start est lancé et que tu utilises http://localhost:5050'
          : error.message || 'Registration failed. Please try again.';

      errorMessage.textContent = backendError;
      errorMessage.classList.remove('hidden');

      // Re-enable submit button so user can try again
      const submitBtn = registerForm.querySelector('button[type="submit"]');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create Account';
    }
  });
});
