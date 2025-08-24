// Integración de Autenticación con la Interfaz
import authService from "./auth-service.js";

class AuthIntegration {
  constructor() {
    this.currentUser = null;
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setupAuthStateListener();
  }

  setupEventListeners() {
    // Botones de logout (desktop y móvil)
    const logoutLink = document.getElementById("logout-link");
    const mobileLogoutLink = document.getElementById("mobile-logout-link");

    if (logoutLink) {
      logoutLink.addEventListener("click", async (e) => {
        e.preventDefault();
        await this.handleLogout();
      });
    }

    if (mobileLogoutLink) {
      mobileLogoutLink.addEventListener("click", async (e) => {
        e.preventDefault();
        await this.handleLogout();
      });
    }
  }

  setupAuthStateListener() {
    // Escuchar cambios en el estado de autenticación
    authService.onAuthStateChanged((user) => {
      this.currentUser = user;
      this.updateUI(user);
    });
  }

  updateUI(user) {
    const authButtons = document.getElementById("auth-buttons");
    const userMenuContainer = document.getElementById("user-menu-container");
    const userAvatar = document.getElementById("user-avatar");
    const userName = document.getElementById("user-name");

    // Elementos móviles
    const mobileAuthButtons = document.getElementById("mobile-auth-buttons");
    const mobileUserSection = document.getElementById("mobile-user-section");
    const mobileUserAvatar = document.getElementById("mobile-user-avatar");
    const mobileUserName = document.getElementById("mobile-user-name");

    if (user) {
      // Usuario autenticado - mostrar menú de usuario
      if (authButtons) authButtons.style.display = "none";
      if (userMenuContainer) userMenuContainer.style.display = "block";
      if (mobileAuthButtons) mobileAuthButtons.style.display = "none";
      if (mobileUserSection) mobileUserSection.style.display = "block";

      // Actualizar información del usuario (desktop)
      if (userAvatar) {
        userAvatar.src =
          user.photoURL || `https://i.pravatar.cc/40?u=${user.email}`;
        userAvatar.alt = `Avatar de ${user.displayName || user.email}`;
      }

      if (userName) {
        userName.textContent = user.displayName || user.email.split("@")[0];
      }

      // Actualizar información del usuario (móvil)
      if (mobileUserAvatar) {
        mobileUserAvatar.src =
          user.photoURL || `https://i.pravatar.cc/40?u=${user.email}`;
        mobileUserAvatar.alt = `Avatar de ${user.displayName || user.email}`;
      }

      if (mobileUserName) {
        mobileUserName.textContent =
          user.displayName || user.email.split("@")[0];
      }

      // Actualizar el área de creación de posts
      this.updatePostCreator(user);
    } else {
      // Usuario no autenticado - mostrar botones de login/registro
      if (authButtons) authButtons.style.display = "flex";
      if (userMenuContainer) userMenuContainer.style.display = "none";
      if (mobileAuthButtons) mobileAuthButtons.style.display = "block";
      if (mobileUserSection) mobileUserSection.style.display = "none";

      // Ocultar el área de creación de posts
      this.hidePostCreator();
    }
  }

  updatePostCreator(user) {
    const postCreatorCard = document.querySelector(".post-creator-card");
    const userAvatar = document.querySelector(
      ".post-creator-header .user-avatar"
    );
    const postTextarea = document.getElementById("post-textarea");

    if (postCreatorCard) {
      postCreatorCard.style.display = "block";
    }

    if (userAvatar) {
      userAvatar.src =
        user.photoURL || `https://i.pravatar.cc/50?u=${user.email}`;
      userAvatar.alt = `Avatar de ${user.displayName || user.email}`;
    }

    if (postTextarea) {
      const displayName = user.displayName || user.email.split("@")[0];
      postTextarea.placeholder = `¿Qué estás pensando, ${displayName}?`;
    }
  }

  hidePostCreator() {
    const postCreatorCard = document.querySelector(".post-creator-card");
    if (postCreatorCard) {
      postCreatorCard.style.display = "none";
    }
  }

  async handleLogout() {
    try {
      const result = await authService.signOut();
      if (result.success) {
        console.log("✅ Sesión cerrada exitosamente");
        // La UI se actualizará automáticamente por el listener de auth state
      } else {
        console.error("❌ Error al cerrar sesión:", result.error);
        this.showErrorMessage("Error al cerrar sesión. Intenta de nuevo.");
      }
    } catch (error) {
      console.error("❌ Error inesperado al cerrar sesión:", error);
      this.showErrorMessage("Error inesperado. Intenta de nuevo.");
    }
  }

  showErrorMessage(message) {
    // TODO: Implementar sistema de notificaciones
    console.error("Error:", message);
    alert(message); // Temporal hasta implementar toasts
  }

  showSuccessMessage(message) {
    // TODO: Implementar sistema de notificaciones
    console.log("Success:", message);
  }

  // Método para obtener el usuario actual
  getCurrentUser() {
    return this.currentUser;
  }

  // Método para verificar si el usuario está autenticado
  isAuthenticated() {
    return this.currentUser !== null;
  }
}

// Crear instancia global
const authIntegration = new AuthIntegration();

// Exportar para uso en otros módulos
export default authIntegration;
