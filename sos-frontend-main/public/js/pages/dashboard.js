document.addEventListener("DOMContentLoaded", async () => {
  const welcomeText = document.getElementById("welcomeText");
  const userEmail = document.getElementById("userEmail");
  const userName = document.getElementById("userName");
  const userCreated = document.getElementById("userCreated");
  const logoutBtn = document.getElementById("logoutBtn");

  try {
    const user = await authAPI.fetchProfile();
    if (!user) {
      window.location.href = "/pages/login.html";
      return;
    }

    welcomeText.textContent = `Hello ${user.first_name} ${user.last_name}, your account is ready.`;
    userEmail.textContent = user.email || "N/A";
    userName.textContent = `${user.first_name} ${user.last_name}`;
    userCreated.textContent = new Date(user.createdAt).toLocaleString();
  } catch (error) {
    console.error("Unable to load profile:", error);
    window.location.href = "/pages/login.html";
  }

  logoutBtn.addEventListener("click", async () => {
    await authAPI.logout();
    window.location.href = "/pages/login.html";
  });
});
