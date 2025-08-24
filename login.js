// Login Page JavaScript
import authService from "./auth-service.js";

class LoginPage {
  constructor() {
    this.currentMode = "login";
    this.isLoading = false;
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setupPasswordToggles();
    this.setupPasswordValidation();
    this.checkAuthState();
  }

  setupEventListeners() {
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

  setupPasswordToggles() {
    const toggles = document.querySelectorAll(".password-toggle");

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

  setupPasswordValidation() {
    const passwordInput = document.getElementById("register-password");
    const confirmInput = document.getElementById("register-confirm-password");
    const strengthBar = document.querySelector(".strength-fill");
    const strengthText = document.querySelector(".strength-text");

    if (passwordInput && strengthBar && strengthText) {
      passwordInput.addEventListener("input", () => {
        const password = passwordInput.value;
        const strength = this.calculatePasswordStrength(password);

        strengthBar.style.width = `${strength.percentage}%`;
        strengthBar.className = `strength-fill ${strength.class}`;
        strengthText.textContent = strength.text;

        if (confirmInput && confirmInput.value) {
          this.validatePasswordMatch();
        }
      });
    }

    if (confirmInput) {
      confirmInput.addEventListener("input", () => {
        this.validatePasswordMatch();
      });
    }
  }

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

  async handleLogin() {
    if (this.isLoading) return;

    const form = document.getElementById("login-form");
    const formData = new FormData(form);
    const email = formData.get("email");
    const password = formData.get("password");

    if (!this.validateLoginForm(email, password)) {
      return;
    }

    this.setLoading(true, "login");

    try {
      const result = await authService.signIn(email, password);
      if (result.success) {
        this.showSuccessMessage("¡Bienvenido de vuelta!");
        setTimeout(() => {
          window.location.href = "index.html";
        }, 1000);
      } else {
        this.handleAuthError({ code: result.error }, "login");
      }
    } catch (error) {
      this.handleAuthError(error, "login");
    } finally {
      this.setLoading(false, "login");
    }
  }

  async handleRegister() {
    if (this.isLoading) return;

    const form = document.getElementById("register-form");
    const formData = new FormData(form);
    const name = formData.get("name");
    const email = formData.get("email");
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");
    const acceptTerms = document.getElementById("terms-checkbox").checked;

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
        this.showSuccessMessage("¡Cuenta creada exitosamente!");
        setTimeout(() => {
          window.location.href = "index.html";
        }, 2000);
      } else {
        this.handleAuthError({ code: result.error }, "register");
      }
    } catch (error) {
      this.handleAuthError(error, "register");
    } finally {
      this.setLoading(false, "register");
    }
  }

  async handleForgotPassword() {
    if (this.isLoading) return;

    const form = document.getElementById("forgot-password-form");
    const formData = new FormData(form);
    const email = formData.get("email");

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

  async handleGoogleAuth() {
    if (this.isLoading) return;

    this.setLoading(true, "google");

    try {
      const result = await authService.signInWithGoogle();
      if (result.success) {
        this.showSuccessMessage("¡Autenticación exitosa!");
        setTimeout(() => {
          window.location.href = "index.html";
        }, 1000);
      } else {
        this.handleAuthError({ code: result.error }, "google");
      }
    } catch (error) {
      this.handleAuthError(error, "google");
    } finally {
      this.setLoading(false, "google");
    }
  }

  validateLoginForm(email, password) {
    let isValid = true;
    this.clearFormErrors("login");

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

    if (!password) {
      this.showFieldError("login-password-error", "La contraseña es requerida");
      isValid = false;
    }

    return isValid;
  }

  validateRegisterForm(name, email, password, confirmPassword, acceptTerms) {
    let isValid = true;
    this.clearFormErrors("register");

    if (!name || name.trim().length < 2) {
      this.showFieldError(
        "register-name-error",
        "El nombre debe tener al menos 2 caracteres"
      );
      isValid = false;
    }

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

    if (!acceptTerms) {
      this.showFieldError(
        "terms-error",
        "Debes aceptar los términos y condiciones"
      );
      isValid = false;
    }

    return isValid;
  }

  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  showFieldError(fieldId, message) {
    const errorElement = document.getElementById(fieldId);
    if (errorElement) {
      errorElement.textContent = message;
    }
  }

  clearFormErrors(formType) {
    const form = document.getElementById(`${formType}-form`);
    if (form) {
      const errorElements = form.querySelectorAll(".form-error");
      errorElements.forEach((element) => {
        element.textContent = "";
      });
    }
  }

  handleAuthError(error, context) {
    console.error("Auth error:", error);

    let message = "Ha ocurrido un error. Por favor intenta de nuevo.";
    let fieldId = null;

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
        if (textSpan) textSpan.style.display = "none";
        if (loadingSpan) loadingSpan.style.display = "inline-flex";
      } else {
        button.disabled = false;
        if (textSpan) textSpan.style.display = "inline";
        if (loadingSpan) loadingSpan.style.display = "none";
      }
    }

    const googleButtons = document.querySelectorAll(".google-btn");
    googleButtons.forEach((btn) => {
      btn.disabled = loading;
    });
  }

  toggleMode() {
    if (this.currentMode === "login") {
      this.showRegister();
    } else {
      this.showLogin();
    }
  }

  showLogin() {
    this.currentMode = "login";
    this.updateFormHeader("Bienvenido de vuelta", "Inicia sesión en tu cuenta");
    this.showForm("login-form");
    this.updateSwitchText("¿No tienes cuenta?", "Regístrate");
    this.clearAllErrors();
  }

  showRegister() {
    this.currentMode = "register";
    this.updateFormHeader("Crear cuenta", "Únete a nuestra comunidad");
    this.showForm("register-form");
    this.updateSwitchText("¿Ya tienes cuenta?", "Iniciar Sesión");
    this.clearAllErrors();
  }

  showForgotPassword() {
    this.currentMode = "forgot";
    this.updateFormHeader(
      "Recuperar contraseña",
      "Te enviaremos un enlace de recuperación"
    );
    this.showForm("forgot-password-form");
    this.hideSwitchSection();
    this.clearAllErrors();
  }

  updateFormHeader(title, subtitle) {
    document.getElementById("form-title").textContent = title;
    document.getElementById("form-subtitle").textContent = subtitle;
  }

  showForm(formId) {
    const forms = document.querySelectorAll(".auth-form");
    forms.forEach((form) => {
      form.classList.remove("active-form");
    });

    document.getElementById(formId).classList.add("active-form");
  }

  updateSwitchText(text, buttonText) {
    document.getElementById("auth-switch-text").textContent = text;
    document.getElementById("auth-switch-btn").textContent = buttonText;
    this.showSwitchSection();
  }

  showSwitchSection() {
    const switchSection = document.querySelector(".auth-switch");
    if (switchSection) {
      switchSection.style.display = "block";
    }
  }

  hideSwitchSection() {
    const switchSection = document.querySelector(".auth-switch");
    if (switchSection) {
      switchSection.style.display = "none";
    }
  }

  clearAllErrors() {
    const errorElements = document.querySelectorAll(".form-error");
    errorElements.forEach((element) => {
      element.textContent = "";
    });
  }

  checkAuthState() {
    authService.onAuthStateChanged((user) => {
      if (user) {
        window.location.href = "index.html";
      }
    });
  }

  showSuccessMessage(message) {
    this.showToast(message, "success");
  }

  showErrorMessage(message) {
    this.showToast(message, "error");
  }

  showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <div class="toast-content">
        <i class="fas ${
          type === "success"
            ? "fa-check-circle"
            : type === "error"
            ? "fa-exclamation-circle"
            : "fa-info-circle"
        }"></i>
        <span>${message}</span>
      </div>
    `;

    if (!document.getElementById("toast-styles")) {
      const style = document.createElement("style");
      style.id = "toast-styles";
      style.textContent = `
        .toast {
          position: fixed;
          top: 20px;
          right: 20px;
          padding: 1rem 1.5rem;
          border-radius: 8px;
          color: white;
          font-weight: 500;
          z-index: 10000;
          animation: slideInToast 0.3s ease-out;
          max-width: 400px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        }
        
        .toast-success {
          background: linear-gradient(135deg, #10b981, #059669);
        }
        
        .toast-error {
          background: linear-gradient(135deg, #ef4444, #dc2626);
        }
        
        .toast-info {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
        }
        
        .toast-content {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        
        @keyframes slideInToast {
          from {
            opacity: 0;
            transform: translateX(100%);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes slideOutToast {
          from {
            opacity: 1;
            transform: translateX(0);
          }
          to {
            opacity: 0;
            transform: translateX(100%);
          }
        }
      `;
      document.head.appendChild(style);
    }

    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = "slideOutToast 0.3s ease-out";
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 4000);
  }
}

new LoginPage();
