// Navegación con Autenticación para la Iglesia Monte Sión
import authService from "./auth-service.js";

class NavigationManager {
  constructor() {
    this.currentUser = null;
    this.isInitialized = false;

    // Elementos del DOM
    this.userMenuContainer = null;
    this.mobileUserSection = null;
    this.hamburgerBtn = null;
    this.navOverlay = null;
    this.mainNav = null;

    // Inicializar cuando el DOM esté listo
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => this.init());
    } else {
      this.init();
    }
  }

  init() {
    this.initializeElements();
    this.setupAuthListener();
    this.setupEventListeners();
    this.isInitialized = true;
  }

  initializeElements() {
    // Elementos de navegación
    this.userMenuContainer = document.querySelector(".user-menu-container");
    this.mobileUserSection = document.querySelector(".mobile-user-section");
    this.hamburgerBtn = document.querySelector(".hamburger");
    this.navOverlay = document.querySelector(".nav-overlay");
    this.mainNav = document.querySelector(".main-nav");

    // Elementos específicos del menú de usuario
    this.userMenuToggle = document.querySelector(".user-menu-toggle");
    this.userDropdownMenu = document.querySelector(".user-dropdown-menu");
  }

  setupAuthListener() {
    // Escuchar cambios en el estado de autenticación
    authService.onAuthStateChanged((user) => {
      this.currentUser = user;
      this.updateNavigationUI();
    });
  }

  updateNavigationUI() {
    if (this.currentUser) {
      this.showAuthenticatedUI();
    } else {
      this.showUnauthenticatedUI();
    }
  }

  showAuthenticatedUI() {
    const userProfile = this.currentUser.profile || {};
    const displayName =
      userProfile.displayName || this.currentUser.displayName || "Usuario";
    const photoURL =
      userProfile.photoURL ||
      this.currentUser.photoURL ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(
        displayName
      )}&background=4f46e5&color=fff`;

    // Actualizar menú de escritorio
    if (this.userMenuContainer) {
      this.userMenuContainer.style.display = "block";

      // Actualizar avatar y nombre en el toggle
      const avatarImg =
        this.userMenuContainer.querySelector(".user-avatar-small");
      const userName =
        this.userMenuContainer.querySelector(".user-name-header");

      if (avatarImg) {
        avatarImg.src = photoURL;
        avatarImg.alt = `Avatar de ${displayName}`;
      }

      if (userName) {
        userName.textContent = displayName;
      }

      // Actualizar menú dropdown
      this.updateDropdownMenu(displayName, photoURL);
    }

    // Actualizar menú móvil
    if (this.mobileUserSection) {
      this.mobileUserSection.style.display = "block";

      const mobileAvatar =
        this.mobileUserSection.querySelector(".user-avatar-small");
      const mobileUserName = this.mobileUserSection.querySelector(
        ".mobile-user-info span"
      );

      if (mobileAvatar) {
        mobileAvatar.src = photoURL;
        mobileAvatar.alt = `Avatar de ${displayName}`;
      }

      if (mobileUserName) {
        mobileUserName.textContent = displayName;
      }
    }

    // Ocultar botones de login si existen
    this.hideLoginButtons();
  }

  showUnauthenticatedUI() {
    // Ocultar menús de usuario autenticado
    if (this.userMenuContainer) {
      this.userMenuContainer.style.display = "none";
    }

    if (this.mobileUserSection) {
      this.mobileUserSection.style.display = "none";
    }

    // Mostrar botones de login
    this.showLoginButtons();
  }

  updateDropdownMenu(displayName, photoURL) {
    // Aquí podríamos agregar información del usuario al menú dropdown
    // Por ahora mantenemos la estructura existente
  }

  showLoginButtons() {
    // Crear botones de login si no existen
    if (!document.querySelector(".auth-buttons")) {
      this.createLoginButtons();
    } else {
      // Si ya existen, solo mostrarlos
      const authButtons = document.querySelector(".auth-buttons");
      authButtons.style.display = "flex";
    }
  }

  hideLoginButtons() {
    const authButtons = document.querySelector(".auth-buttons");
    if (authButtons) {
      authButtons.style.display = "none";
    }
  }

  createLoginButtons() {
    // Crear contenedor de botones de autenticación para escritorio
    const authButtons = document.createElement("div");
    authButtons.className = "auth-buttons";
    authButtons.innerHTML = `
      <button type="button" class="auth-btn login-btn">
        <i class="fas fa-sign-in-alt"></i> Iniciar Sesión
      </button>
      <button type="button" class="auth-btn register-btn">
        <i class="fas fa-user-plus"></i> Registrarse
      </button>
    `;

    // Insertar antes del botón hamburger
    const headerActions = document.querySelector(".header-actions");
    if (headerActions && this.hamburgerBtn) {
      headerActions.insertBefore(authButtons, this.hamburgerBtn);
    }

    // Crear botones para móvil
    this.createMobileLoginButtons();

    // Agregar event listeners
    this.setupLoginButtonListeners();
  }

  createMobileLoginButtons() {
    // Crear sección de login para móvil
    const mobileAuthSection = document.createElement("div");
    mobileAuthSection.className = "mobile-auth-section";
    mobileAuthSection.innerHTML = `
      <div class="mobile-auth-actions">
        <button type="button" class="mobile-auth-btn mobile-login-btn">
          <i class="fas fa-sign-in-alt"></i> Iniciar Sesión
        </button>
        <button type="button" class="mobile-auth-btn mobile-register-btn">
          <i class="fas fa-user-plus"></i> Registrarse
        </button>
      </div>
    `;

    // Agregar al final del nav móvil
    if (this.mainNav) {
      this.mainNav.appendChild(mobileAuthSection);
    }
  }

  setupLoginButtonListeners() {
    // Event listeners para botones de escritorio
    document.addEventListener("click", (e) => {
      if (
        e.target.closest(".login-btn") ||
        e.target.closest(".mobile-login-btn")
      ) {
        this.handleLogin();
      }

      if (
        e.target.closest(".register-btn") ||
        e.target.closest(".mobile-register-btn")
      ) {
        this.handleRegister();
      }
    });
  }

  handleLogin() {
    // Importar dinámicamente el modal de autenticación
    import("./auth-modal.js")
      .then(({ default: authModal }) => {
        authModal.show("login");
      })
      .catch((error) => {
        console.error("Error al cargar el modal de autenticación:", error);
      });
  }

  handleRegister() {
    // Importar dinámicamente el modal de autenticación
    import("./auth-modal.js")
      .then(({ default: authModal }) => {
        authModal.show("register");
      })
      .catch((error) => {
        console.error("Error al cargar el modal de autenticación:", error);
      });
  }

  setupEventListeners() {
    // Event listener para logout
    document.addEventListener("click", (e) => {
      if (e.target.closest(".logout-link")) {
        e.preventDefault();
        this.handleLogout();
      }
    });

    // Event listeners para menú de usuario (ya existentes en el CSS)
    if (this.userMenuToggle) {
      this.userMenuToggle.addEventListener("click", () => {
        const isExpanded =
          this.userMenuToggle.getAttribute("aria-expanded") === "true";
        this.userMenuToggle.setAttribute("aria-expanded", !isExpanded);
        this.userDropdownMenu?.classList.toggle("show");
      });
    }

    // Cerrar menú de usuario al hacer clic fuera
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".user-menu-container")) {
        this.userMenuToggle?.setAttribute("aria-expanded", "false");
        this.userDropdownMenu?.classList.remove("show");
      }
    });

    // Event listeners para navegación móvil (hamburger)
    this.setupMobileNavigation();
  }

  setupMobileNavigation() {
    if (this.hamburgerBtn) {
      this.hamburgerBtn.addEventListener("click", () => {
        const isExpanded =
          this.hamburgerBtn.getAttribute("aria-expanded") === "true";
        this.hamburgerBtn.setAttribute("aria-expanded", !isExpanded);
        this.hamburgerBtn.classList.toggle("is-active");
        this.mainNav?.classList.toggle("show");
        this.navOverlay?.classList.toggle("show");
        document.body.classList.toggle("body-no-scroll");
      });
    }

    // Cerrar menú móvil al hacer clic en overlay
    if (this.navOverlay) {
      this.navOverlay.addEventListener("click", () => {
        this.closeMobileNav();
      });
    }

    // Cerrar menú móvil al hacer clic en un enlace
    document.addEventListener("click", (e) => {
      if (e.target.closest(".nav-list a")) {
        this.closeMobileNav();
      }
    });
  }

  closeMobileNav() {
    this.hamburgerBtn?.setAttribute("aria-expanded", "false");
    this.hamburgerBtn?.classList.remove("is-active");
    this.mainNav?.classList.remove("show");
    this.navOverlay?.classList.remove("show");
    document.body.classList.remove("body-no-scroll");
  }

  async handleLogout() {
    try {
      const result = await authService.signOut();
      if (result.success) {
        console.log("✅ Sesión cerrada exitosamente");
        // Cerrar menús abiertos
        this.closeMobileNav();
        this.userDropdownMenu?.classList.remove("show");

        // Opcional: mostrar mensaje de confirmación
        this.showToast("Sesión cerrada exitosamente", "success");
      } else {
        console.error("❌ Error al cerrar sesión:", result.error);
        this.showToast("Error al cerrar sesión", "error");
      }
    } catch (error) {
      console.error("❌ Error inesperado al cerrar sesión:", error);
      this.showToast("Error inesperado al cerrar sesión", "error");
    }
  }

  showToast(message, type = "info") {
    // Función simple para mostrar notificaciones
    // Más adelante podemos mejorar esto con un sistema de toast más sofisticado
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${
        type === "success"
          ? "#27ae60"
          : type === "error"
          ? "#e74c3c"
          : "#3498db"
      };
      color: white;
      padding: 1rem;
      border-radius: 8px;
      z-index: 10000;
      opacity: 0;
      transform: translateX(100%);
      transition: all 0.3s ease;
    `;

    document.body.appendChild(toast);

    // Mostrar toast
    setTimeout(() => {
      toast.style.opacity = "1";
      toast.style.transform = "translateX(0)";
    }, 100);

    // Ocultar toast después de 3 segundos
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 300);
    }, 3000);
  }
}

// Método para mostrar información del usuario (agregar si no existe)
showUserInfo(user) {
  this.hideLoginButtons();
  
  // Crear contenedor de información del usuario
  const userInfo = document.createElement('div');
  userInfo.className = 'user-info';
  userInfo.innerHTML = `
    <img src="${user.photoURL || 'https://i.pravatar.cc/40?u=' + user.uid}" 
         alt="Avatar de ${user.displayName || user.email}" 
         class="user-avatar">
    <span class="user-name">${user.displayName || user.email}</span>
    <button type="button" class="logout-btn" id="logout-btn">
      <i class="fas fa-sign-out-alt"></i>
    </button>
  `;
  
  // Insertar en header-actions
  const headerActions = document.querySelector('.header-actions');
  if (headerActions && this.hamburgerBtn) {
    headerActions.insertBefore(userInfo, this.hamburgerBtn);
  }
  
  // Agregar event listener para logout
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      // Llamar al método de logout de auth-service
      if (window.authService) {
        window.authService.signOut();
      }
    });
  }
}

// Crear instancia única del navegador
const navigationManager = new NavigationManager();

// Exportar para uso en otros módulos si es necesario
export default navigationManager;
