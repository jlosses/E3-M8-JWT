// ============================================
// LÓGICA DEL CLIENTE - REGISTRO Y LOGIN
// ============================================

// Detectar en qué página estamos
const isRegisterPage = window.location.pathname.includes("register.html");
const isLoginPage = window.location.pathname.includes("login.html");
const isProfilePage = window.location.pathname.includes("perfil.html");

// ============================================
// REGISTRO
// ============================================

if (isRegisterPage) {
  const form = document.getElementById("registerForm");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {
      const response = await fetch("/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("✅ Usuario registrado. Ahora inicia sesión.");
        window.location.href = "/login.html";
      } else {
        alert("❌ Error: " + data.error);
      }
    } catch (error) {
      alert("❌ Error de conexión");
    }
  });
}

// ============================================
// LOGIN
// ============================================

if (isLoginPage) {
  const form = document.getElementById("loginForm");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {
      const response = await fetch("/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Guardar el token en localStorage
        localStorage.setItem("token", data.token);
        alert("✅ Login exitoso");
        window.location.href = "/perfil.html";
      } else {
        alert("❌ Error: " + data.error);
      }
    } catch (error) {
      alert("❌ Error de conexión");
    }
  });
}

// ============================================
// PERFIL PROTEGIDO
// ============================================

if (isProfilePage) {
  // Función para cargar el perfil
  async function loadProfile() {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("❌ No tienes un token válido. Inicia sesión primero.");
      window.location.href = "/login.html";
      return;
    }

    document.getElementById("loading").style.display = "block";
    document.getElementById("profile").style.display = "none";
    document.getElementById("error").style.display = "none";

    try {
      const response = await fetch("/perfil", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        document.getElementById("username").textContent = data.usuario.username;
        document.getElementById("role").textContent = data.usuario.rol;
        document.getElementById("profile").style.display = "block";
      } else {
        document.getElementById("errorMessage").textContent = data.error;
        document.getElementById("error").style.display = "block";
      }
    } catch (error) {
      document.getElementById("errorMessage").textContent = "Error de conexión";
      document.getElementById("error").style.display = "block";
    } finally {
      document.getElementById("loading").style.display = "none";
    }
  }

  // Cargar perfil al cargar la página
  loadProfile();

  // Botón de actualizar perfil
  document.getElementById("refreshBtn").addEventListener("click", loadProfile);

  // Botón de cerrar sesión
  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    alert("✅ Sesión cerrada");
    window.location.href = "/login.html";
  });
}
