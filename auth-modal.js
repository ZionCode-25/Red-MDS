// Modal de Autenticación
import authService from "./auth-service.js";

class AuthModal {
  constructor() {
    this.modal = document.getElementById("auth-modal");
    this.currentMode = "login";
    this.isLoading = false;

    this.init();
  }

  // Inicializar modal y event listeners
  init() {
    this.setupEventListeners();
    this.setupPasswordToggles();
    this.setupPasswordValidation();
  }

  // Configurar event listeners
  setupEventListeners() {
    // Close modal
    this.modal.querySelector(".modal-close").addEventListener("click", () => {
      this.close();
    });

    // Close on backdrop click
    this.modal.addEventListener("click", (e) => {
      if (e.target === this.modal) {
        this.close();
      }
    });

    // Switch between forms
    document.getElementById("auth-switch-btn").addEventListener("click", () => {
      this.toggleMode();
    });

    // Forgot password link
    document
      .getElementById("forgot-password-link")
      .addEventListener("click", (e) => {
        e.preventDefault();
        this.showForgotPassword();
      });

    // Back to login from forgot password
    document.getElementById("back-to-login").addEventListener("click", (e) => {
      e.preventDefault();
      this.showLogin();
    });

    // Login form
    document.getElementById("login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleLogin();
    });

    // Register form
    document.getElementById("register-form").addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleRegister();
    });

    // Forgot password form
    document
      .getElementById("forgot-password-form")
      .addEventListener("submit", (e) => {
        e.preventDefault();
        this.handleForgotPassword();
      });

    // Google authentication
    document.getElementById("google-login").addEventListener("click", () => {
      this.handleGoogleAuth();
    });

    document.getElementById("google-register").addEventListener("click", () => {
      this.handleGoogleAuth();
    });
  }

  // Configurar toggles de contraseña
  setupPasswordToggles() {
    const toggles = this.modal.querySelectorAll(".password-toggle");

    toggles.forEach((toggle) => {
      toggle.addEventListener("click", () => {
        const input = toggle.parentElement.querySelector("input");
        const icon = toggle.querySelector("i");

        if (input.type === "password") {
          input.type = "text";
          icon.classList.remove("fa-eye");
          icon.classList.add("fa-eye-slash");
        } else {
          input.type = "password";
          icon.classList.remove("fa-eye-slash");
          icon.classList.add("fa-eye");
        }
      });
    });
  }

  // Configurar validación de contraseña
  setupPasswordValidation() {
    const passwordInput = document.getElementById("register-password");
    const confirmInput = document.getElementById("register-confirm-password");
    const strengthBar = this.modal.querySelector(".password-strength-fill");
    const strengthText = this.modal.querySelector(".password-strength-text");

    passwordInput.addEventListener("input", () => {
      const password = passwordInput.value;
      const strength = this.calculatePasswordStrength(password);

      // Actualizar barra de fuerza
      strengthBar.style.width = `${strength.percentage}%`;
      strengthBar.className = `password-strength-fill ${strength.class}`;
      strengthText.textContent = strength.text;

      // Validar confirmación si ya tiene valor
      if (confirmInput.value) {
        this.validatePasswordMatch();
      }
    });

    confirmInput.addEventListener("input", () => {
      this.validatePasswordMatch();
    });
  }

  // Calcular fuerza de contraseña
  calculatePasswordStrength(password) {
    let score = 0;
    let feedback = [];

    if (password.length >= 8) score += 25;
    else feedback.push("mínimo 8 caracteres");

    if (/[a-z]/.test(password)) score += 25;
    else feedback.push("minúsculas");

    if (/[A-Z]/.test(password)) score += 25;
    else feedback.push("mayúsculas");

    if (/[0-9]/.test(password)) score += 25;
    else feedback.push("números");

    let strengthClass = "weak";
    let strengthText = "Muy débil";

    if (score >= 75) {
      strengthClass = "strong";
      strengthText = "Fuerte";
    } else if (score >= 50) {
      strengthClass = "medium";
      strengthText = "Media";
    } else if (score >= 25) {
      strengthClass = "fair";
      strengthText = "Débil";
    }

    if (feedback.length > 0 && password.length > 0) {
      strengthText += ` (falta: ${feedback.join(", ")})`;
    }

    return {
      percentage: score,
      class: strengthClass,
      text: strengthText,
    };
  }

  // Validar coincidencia de contraseñas
  validatePasswordMatch() {
    const password = document.getElementById("register-password").value;
    const confirm = document.getElementById("register-confirm-password").value;
    const errorElement = document.getElementById(
      "register-confirm-password-error"
    );

    if (confirm && password !== confirm) {
      errorElement.textContent = "Las contraseñas no coinciden";
      return false;
    } else {
      errorElement.textContent = "";
      return true;
    }
  }

  // Manejar login
  async handleLogin() {
    if (this.isLoading) return;

    const form = document.getElementById("login-form");
    const formData = new FormData(form);
    const email = formData.get("email");
    const password = formData.get("password");

    // Validar campos
    if (!this.validateLoginForm(email, password)) {
      return;
    }

    this.setLoading(true, "login");

    try {
      const result = await authService.signIn(email, password);
      if (result.success) {
        this.close();
        this.showSuccessMessage("¡Bienvenido de vuelta!");
      } else {
        this.handleAuthError({ code: result.error }, "login");
      }
    } catch (error) {
      this.handleAuthError(error, "login");
    } finally {
      this.setLoading(false, "login");
    }
  }

  // Manejar registro
  async handleRegister() {
    if (this.isLoading) return;

    const form = document.getElementById("register-form");
    const formData = new FormData(form);
    const name = formData.get("name");
    const email = formData.get("email");
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");
    const acceptTerms = document.getElementById("terms-checkbox").checked;

    // Validar campos
    if (
      !this.validateRegisterForm(
        name,
        email,
        password,
        confirmPassword,
        acceptTerms
      )
    ) {
      return;
    }

    this.setLoading(true, "register");

    try {
      const result = await authService.signUp(email, password, name);
      if (result.success) {
        this.close();
        this.showSuccessMessage(
          "¡Cuenta creada exitosamente! Revisa tu email para verificar tu cuenta."
        );
      } else {
        this.handleAuthError({ code: result.error }, "register");
      }
    } catch (error) {
      this.handleAuthError(error, "register");
    } finally {
      this.setLoading(false, "register");
    }
  }

  // Manejar recuperación de contraseña
  async handleForgotPassword() {
    if (this.isLoading) return;

    const form = document.getElementById("forgot-password-form");
    const formData = new FormData(form);
    const email = formData.get("email");

    // Validar email
    if (!this.validateEmail(email)) {
      this.showFieldError(
        "forgot-email-error",
        "Por favor ingresa un email válido"
      );
      return;
    }

    this.setLoading(true, "forgot");

    try {
      const result = await authService.sendPasswordReset(email);
      if (result.success) {
        this.showSuccessMessage(
          "Se ha enviado un enlace de recuperación a tu email"
        );
        this.showLogin();
      } else {
        this.handleAuthError({ code: result.error }, "forgot");
      }
    } catch (error) {
      this.handleAuthError(error, "forgot");
    } finally {
      this.setLoading(false, "forgot");
    }
  }

  // Manejar autenticación con Google
  async handleGoogleAuth() {
    if (this.isLoading) return;

    this.setLoading(true, "google");

    try {
      const result = await authService.signInWithGoogle();
      if (result.success) {
        this.close();
        this.showSuccessMessage("¡Autenticación exitosa!");
      } else {
        this.handleAuthError({ code: result.error }, "google");
      }
    } catch (error) {
      this.handleAuthError(error, "google");
    } finally {
      this.setLoading(false, "google");
    }
  }

  // Validar formulario de login
  validateLoginForm(email, password) {
    let isValid = true;

    // Limpiar errores previos
    this.clearFormErrors("login");

    // Validar email
    if (!email) {
      this.showFieldError("login-email-error", "El email es requerido");
      isValid = false;
    } else if (!this.validateEmail(email)) {
      this.showFieldError(
        "login-email-error",
        "Por favor ingresa un email válido"
      );
      isValid = false;
    }

    // Validar contraseña
    if (!password) {
      this.showFieldError("login-password-error", "La contraseña es requerida");
      isValid = false;
    }

    return isValid;
  }

  // Validar formulario de registro
  validateRegisterForm(name, email, password, confirmPassword, acceptTerms) {
    let isValid = true;

    // Limpiar errores previos
    this.clearFormErrors("register");

    // Validar nombre
    if (!name || name.trim().length < 2) {
      this.showFieldError(
        "register-name-error",
        "El nombre debe tener al menos 2 caracteres"
      );
      isValid = false;
    }

    // Validar email
    if (!email) {
      this.showFieldError("register-email-error", "El email es requerido");
      isValid = false;
    } else if (!this.validateEmail(email)) {
      this.showFieldError(
        "register-email-error",
        "Por favor ingresa un email válido"
      );
      isValid = false;
    }

    // Validar contraseña
    if (!password) {
      this.showFieldError(
        "register-password-error",
        "La contraseña es requerida"
      );
      isValid = false;
    } else if (password.length < 6) {
      this.showFieldError(
        "register-password-error",
        "La contraseña debe tener al menos 6 caracteres"
      );
      isValid = false;
    }

    // Validar confirmación de contraseña
    if (!confirmPassword) {
      this.showFieldError(
        "register-confirm-password-error",
        "Confirma tu contraseña"
      );
      isValid = false;
    } else if (password !== confirmPassword) {
      this.showFieldError(
        "register-confirm-password-error",
        "Las contraseñas no coinciden"
      );
      isValid = false;
    }

    // Validar términos
    if (!acceptTerms) {
      this.showFieldError(
        "terms-error",
        "Debes aceptar los términos y condiciones"
      );
      isValid = false;
    }

    return isValid;
  }

  // Validar email
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Mostrar error en campo específico
  showFieldError(fieldId, message) {
    const errorElement = document.getElementById(fieldId);
    if (errorElement) {
      errorElement.textContent = message;
    }
  }

  // Limpiar errores de formulario
  clearFormErrors(formType) {
    const form = document.getElementById(`${formType}-form`);
    const errorElements = form.querySelectorAll(".form-error");
    errorElements.forEach((element) => {
      element.textContent = "";
    });
  }

  // Manejar errores de autenticación
  handleAuthError(error, context) {
    console.error("Auth error:", error);

    let message = "Ha ocurrido un error. Por favor intenta de nuevo.";
    let fieldId = null;

    // Mapear errores específicos de Firebase
    switch (error.code) {
      case "auth/user-not-found":
        message = "No existe una cuenta con este email";
        fieldId =
          context === "login" ? "login-email-error" : "forgot-email-error";
        break;
      case "auth/wrong-password":
        message = "Contraseña incorrecta";
        fieldId = "login-password-error";
        break;
      case "auth/email-already-in-use":
        message = "Ya existe una cuenta con este email";
        fieldId = "register-email-error";
        break;
      case "auth/weak-password":
        message = "La contraseña es muy débil";
        fieldId = "register-password-error";
        break;
      case "auth/invalid-email":
        message = "El formato del email no es válido";
        fieldId =
          context === "login"
            ? "login-email-error"
            : context === "register"
            ? "register-email-error"
            : "forgot-email-error";
        break;
      case "auth/too-many-requests":
        message = "Demasiados intentos fallidos. Intenta más tarde.";
        break;
      case "auth/network-request-failed":
        message = "Error de conexión. Verifica tu internet.";
        break;
    }

    if (fieldId) {
      this.showFieldError(fieldId, message);
    } else {
      this.showErrorMessage(message);
    }
  }

  // Establecer estado de carga
  setLoading(loading, context) {
    this.isLoading = loading;

    const buttons = {
      login: "login-submit",
      register: "register-submit",
      forgot: "forgot-submit",
    };

    const buttonId = buttons[context];
    if (buttonId) {
      const button = document.getElementById(buttonId);
      const textSpan = button.querySelector(".btn-text");
      const loadingSpan = button.querySelector(".btn-loading");

      if (loading) {
        button.disabled = true;
        textSpan.style.display = "none";
        loadingSpan.style.display = "inline-flex";
      } else {
        button.disabled = false;
        textSpan.style.display = "inline";
        loadingSpan.style.display = "none";
      }
    }

    // Deshabilitar botones de Google durante cualquier carga
    const googleButtons = this.modal.querySelectorAll(".google-auth-btn");
    googleButtons.forEach((btn) => {
      btn.disabled = loading;
    });
  }

  // Cambiar entre modos (login/register)
  toggleMode() {
    if (this.currentMode === "login") {
      this.showRegister();
    } else {
      this.showLogin();
    }
  }

  // Mostrar formulario de login
  showLogin() {
    this.currentMode = "login";
    this.updateModalTitle("Iniciar Sesión");
    this.showForm("login-form");
    this.updateSwitchText("¿No tienes cuenta?", "Regístrate");
    this.clearAllErrors();
  }

  // Mostrar formulario de registro
  showRegister() {
    this.currentMode = "register";
    this.updateModalTitle("Crear Cuenta");
    this.showForm("register-form");
    this.updateSwitchText("¿Ya tienes cuenta?", "Iniciar Sesión");
    this.clearAllErrors();
  }

  // Mostrar formulario de recuperación
  showForgotPassword() {
    this.currentMode = "forgot";
    this.updateModalTitle("Recuperar Contraseña");
    this.showForm("forgot-password-form");
    this.hideSwitchSection();
    this.clearAllErrors();
  }

  // Actualizar título del modal
  updateModalTitle(title) {
    document.getElementById("auth-modal-title").textContent = title;
  }

  // Mostrar formulario específico
  showForm(formId) {
    const forms = this.modal.querySelectorAll(".auth-form");
    forms.forEach((form) => {
      form.classList.remove("active-form");
    });

    document.getElementById(formId).classList.add("active-form");
  }

  // Actualizar texto de cambio de modo
  updateSwitchText(text, buttonText) {
    document.getElementById("auth-switch-text").textContent = text;
    document.getElementById("auth-switch-btn").textContent = buttonText;
    this.showSwitchSection();
  }

  // Mostrar sección de cambio
  showSwitchSection() {
    this.modal.querySelector(".auth-switch").style.display = "block";
  }

  // Ocultar sección de cambio
  hideSwitchSection() {
    this.modal.querySelector(".auth-switch").style.display = "none";
  }

  // Limpiar todos los errores
  clearAllErrors() {
    const errorElements = this.modal.querySelectorAll(".form-error");
    errorElements.forEach((element) => {
      element.textContent = "";
    });
  }

  // Mostrar modal
  show(mode = "login") {
    if (mode === "register") {
      this.showRegister();
    } else if (mode === "forgot") {
      this.showForgotPassword();
    } else {
      this.showLogin();
    }

    this.modal.style.display = "block";
    this.modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    // Focus en el primer input
    setTimeout(() => {
      const firstInput = this.modal.querySelector(".active-form input");
      if (firstInput) {
        firstInput.focus();
      }
    }, 100);
  }

  // Cerrar modal
  close() {
    this.modal.style.display = "none";
    this.modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    this.clearAllErrors();
    this.setLoading(false, "login");
    this.setLoading(false, "register");
    this.setLoading(false, "forgot");
  }

  // Mostrar mensaje de éxito
  showSuccessMessage(message) {
    // Implementar toast o notificación de éxito
    console.log("Success:", message);
    // TODO: Implementar sistema de notificaciones
  }

  // Mostrar mensaje de error
  showErrorMessage(message) {
    // Implementar toast o notificación de error
    console.error("Error:", message);
    // TODO: Implementar sistema de notificaciones
  }
}

// Crear instancia global del modal
const authModal = new AuthModal();

// Exportar para uso en otros módulos
export default authModal;
