// Script de prueba para simular autenticación
import authService from "./auth-service.js";

// Función para simular un usuario autenticado
function simulateAuthenticatedUser() {
  // Crear un usuario simulado
  const mockUser = {
    uid: "test-user-123",
    email: "usuario@test.com",
    displayName: "Usuario de Prueba",
    photoURL: null,
    profile: {
      displayName: "Usuario de Prueba",
      photoURL: null,
      role: "miembro",
      bio: "Usuario de prueba para desarrollo",
      joinDate: new Date(),
      isEmailVerified: true,
      isApproved: true,
      lastActive: new Date(),
    },
  };

  // Simular el cambio de estado de autenticación
  authService.currentUser = mockUser;

  // Notificar a todos los listeners
  authService.authStateListeners.forEach((callback) => {
    callback(mockUser);
  });

  console.log("✅ Usuario simulado autenticado:", mockUser.email);
}

// Función para simular logout
function simulateLogout() {
  authService.currentUser = null;

  // Notificar a todos los listeners
  authService.authStateListeners.forEach((callback) => {
    callback(null);
  });

  console.log("✅ Usuario simulado desautenticado");
}

// Agregar botones de prueba al DOM
function addTestButtons() {
  const testContainer = document.createElement("div");
  testContainer.style.cssText = `
    position: fixed;
    bottom: 20px;
    left: 20px;
    background: rgba(0,0,0,0.8);
    color: white;
    padding: 1rem;
    border-radius: 8px;
    z-index: 10000;
    display: flex;
    gap: 0.5rem;
    flex-direction: column;
  `;

  testContainer.innerHTML = `
    <h4 style="margin: 0 0 0.5rem 0; font-size: 0.9rem;">🧪 Pruebas de Auth</h4>
    <button id="test-login" style="padding: 0.5rem; border: none; border-radius: 4px; cursor: pointer;">
      Simular Login
    </button>
    <button id="test-logout" style="padding: 0.5rem; border: none; border-radius: 4px; cursor: pointer;">
      Simular Logout
    </button>
  `;

  document.body.appendChild(testContainer);

  // Event listeners
  document
    .getElementById("test-login")
    .addEventListener("click", simulateAuthenticatedUser);
  document
    .getElementById("test-logout")
    .addEventListener("click", simulateLogout);
}

// Inicializar cuando el DOM esté listo
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", addTestButtons);
} else {
  addTestButtons();
}

export { simulateAuthenticatedUser, simulateLogout };
