document.addEventListener("DOMContentLoaded", () => {
  // --- Selectores del DOM ---
  const hamburgerButton = document.querySelector(".hamburger");
  const mainNav = document.querySelector(".main-nav");
  const navOverlay = document.querySelector(".nav-overlay");
  const userMenuToggle = document.querySelector(".user-menu-toggle");
  const userDropdownMenu = document.querySelector(".user-dropdown-menu");
  const darkModeCheckbox = document.getElementById("dark-mode-checkbox");
  const mobileDarkModeCheckbox = document.getElementById(
    "mobile-dark-mode-checkbox"
  );
  const body = document.body;

  // --- Lógica del Menú Móvil (Hamburguesa) ---
  const toggleMenu = () => {
    const isOpen = mainNav.classList.contains("show");
    hamburgerButton.classList.toggle("is-active");
    mainNav.classList.toggle("show");
    navOverlay.classList.toggle("show");
    body.classList.toggle("body-no-scroll");

    // Actualizar atributos ARIA
    hamburgerButton.setAttribute("aria-expanded", !isOpen);
    hamburgerButton.setAttribute(
      "aria-label",
      !isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"
    );
  };

  if (hamburgerButton) {
    hamburgerButton.addEventListener("click", toggleMenu);
  }

  if (navOverlay) {
    navOverlay.addEventListener("click", toggleMenu);
  }

  // Cierra el menú cuando se hace clic en un enlace de navegación
  if (mainNav) {
    mainNav.querySelectorAll(".nav-list a").forEach((link) => {
      link.addEventListener("click", () => {
        if (mainNav.classList.contains("show")) {
          toggleMenu();
        }
      });
    });
  }

  // --- Lógica del Menú de Usuario (Escritorio) ---
  if (userMenuToggle && userDropdownMenu) {
    userMenuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = userDropdownMenu.classList.contains("show");
      userDropdownMenu.classList.toggle("show");

      // Actualizar atributos ARIA
      userMenuToggle.setAttribute("aria-expanded", !isOpen);
    });

    // Cerrar menú de usuario si se hace clic fuera
    document.addEventListener("click", (e) => {
      if (
        userDropdownMenu.classList.contains("show") &&
        !userMenuToggle.contains(e.target) &&
        !userDropdownMenu.contains(e.target)
      ) {
        userDropdownMenu.classList.remove("show");
        userMenuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // --- Lógica del Modo Oscuro ---
  const toggleDarkMode = (enabled) => {
    if (enabled) {
      body.classList.add("dark-mode");
      localStorage.setItem("darkMode", "enabled");
    } else {
      body.classList.remove("dark-mode");
      localStorage.setItem("darkMode", "disabled");
    }

    // Sincronizar ambos checkboxes
    if (darkModeCheckbox) darkModeCheckbox.checked = enabled;
    if (mobileDarkModeCheckbox) mobileDarkModeCheckbox.checked = enabled;
  };

  // Comprobar preferencia guardada al cargar la página
  const isDarkModeEnabled = localStorage.getItem("darkMode") === "enabled";
  toggleDarkMode(isDarkModeEnabled);

  // Event listeners para ambos checkboxes
  if (darkModeCheckbox) {
    darkModeCheckbox.addEventListener("change", () => {
      toggleDarkMode(darkModeCheckbox.checked);
    });
  }

  if (mobileDarkModeCheckbox) {
    mobileDarkModeCheckbox.addEventListener("change", () => {
      toggleDarkMode(mobileDarkModeCheckbox.checked);
    });
  }
});
