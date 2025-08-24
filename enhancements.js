// === MEJORAS Y FUNCIONALIDADES ADICIONALES ===

document.addEventListener("DOMContentLoaded", () => {
  // --- ELEMENTOS DEL DOM ---
  const postTextarea = document.getElementById("post-textarea");
  const searchInput = document.getElementById("search-input");
  const filterButtons = document.querySelectorAll(".filter-btn");

  // --- SISTEMA DE NOTIFICACIONES TOAST ---
  const createToastContainer = () => {
    if (!document.querySelector(".toast-container")) {
      const container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    return document.querySelector(".toast-container");
  };

  const showToast = (message, type = "info", duration = 3000) => {
    const container = createToastContainer();
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    // Mostrar toast
    setTimeout(() => toast.classList.add("show"), 100);

    // Ocultar y remover toast
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => container.removeChild(toast), 300);
    }, duration);
  };

  // --- CONTADOR DE CARACTERES ---
  const updateCharacterCounter = () => {
    if (!postTextarea) return;

    const counter = document.getElementById("character-counter");
    if (!counter) return;

    const currentLength = postTextarea.value.length;
    const maxLength = postTextarea.getAttribute("maxlength") || 500;

    counter.textContent = `${currentLength}/${maxLength}`;

    // Cambiar color si se acerca al límite
    if (currentLength > maxLength * 0.9) {
      counter.classList.add("warning");
    } else {
      counter.classList.remove("warning");
    }
  };

  if (postTextarea) {
    postTextarea.addEventListener("input", updateCharacterCounter);
    updateCharacterCounter(); // Inicializar
  }

  // --- SISTEMA DE REACCIONES EXPANDIDO ---
  const reactions = [
    { emoji: "❤️", name: "love", label: "Me encanta" },
    { emoji: "👍", name: "like", label: "Me gusta" },
    { emoji: "😢", name: "sad", label: "Me entristece" },
    { emoji: "😮", name: "wow", label: "Me asombra" },
    { emoji: "😡", name: "angry", label: "Me enoja" },
  ];

  const createReactionsContainer = (post) => {
    const container = document.createElement("div");
    container.className = "reactions-container";

    reactions.forEach((reaction) => {
      const btn = document.createElement("button");
      btn.className = "reaction-btn";
      btn.dataset.reaction = reaction.name;
      btn.setAttribute("aria-label", reaction.label);

      const count = post.reactions?.[reaction.name] || 0;
      const isActive = post.userReactions?.includes(reaction.name);

      if (isActive) btn.classList.add("active");

      btn.innerHTML = `${reaction.emoji} <span>${count || ""}</span>`;
      container.appendChild(btn);
    });

    return container;
  };

  // --- BÚSQUEDA Y FILTROS ---
  let searchTerm = "";
  let currentFilter = "all";

  const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };

  const filterPosts = () => {
    const posts = document.querySelectorAll(".post-card");

    posts.forEach((post) => {
      const content = post.textContent.toLowerCase();
      const matchesSearch = content.includes(searchTerm.toLowerCase());

      let matchesFilter = true;
      if (currentFilter === "recent") {
        // Mostrar solo posts de las últimas 24 horas
        const timestamp = post.querySelector(".post-timestamp");
        if (timestamp) {
          const timeText = timestamp.textContent;
          matchesFilter =
            timeText.includes("hora") ||
            timeText.includes("minuto") ||
            timeText.includes("ahora");
        }
      } else if (currentFilter === "popular") {
        // Mostrar posts con más de 10 likes
        const likeBtn = post.querySelector(".like-btn");
        if (likeBtn) {
          const likesText = likeBtn.textContent;
          const likesCount = parseInt(likesText.match(/\d+/)?.[0] || 0);
          matchesFilter = likesCount >= 10;
        }
      }

      post.style.display = matchesSearch && matchesFilter ? "block" : "none";
    });
  };

  const debouncedFilter = debounce(filterPosts, 300);

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchTerm = e.target.value;
      debouncedFilter();
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      filterPosts();
    });
  });

  // --- SKELETON LOADING ---
  const createSkeletonPost = () => {
    const skeleton = document.createElement("div");
    skeleton.className = "skeleton-post";
    skeleton.innerHTML = `
            <div class="skeleton skeleton-avatar"></div>
            <div class="skeleton skeleton-text short"></div>
            <div class="skeleton skeleton-text medium"></div>
            <div class="skeleton skeleton-text long"></div>
            <div class="skeleton skeleton-text medium"></div>
        `;
    return skeleton;
  };

  const showSkeletonLoading = (container, count = 3) => {
    container.innerHTML = "";
    for (let i = 0; i < count; i++) {
      container.appendChild(createSkeletonPost());
    }
  };

  // --- DRAG AND DROP PARA IMÁGENES ---
  const createDragDropArea = () => {
    const area = document.createElement("div");
    area.className = "drag-drop-area";
    area.innerHTML = `
            <i class="fas fa-cloud-upload-alt"></i>
            <p>Arrastra una imagen aquí o haz clic para seleccionar</p>
        `;
    return area;
  };

  const handleDragDrop = (area, fileInput) => {
    ["dragenter", "dragover", "dragleave", "drop"].forEach((eventName) => {
      area.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
      e.preventDefault();
      e.stopPropagation();
    }

    ["dragenter", "dragover"].forEach((eventName) => {
      area.addEventListener(
        eventName,
        () => area.classList.add("dragover"),
        false
      );
    });

    ["dragleave", "drop"].forEach((eventName) => {
      area.addEventListener(
        eventName,
        () => area.classList.remove("dragover"),
        false
      );
    });

    area.addEventListener("drop", (e) => {
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        fileInput.files = files;
        fileInput.dispatchEvent(new Event("change"));
        showToast("Imagen cargada correctamente", "success");
      }
    });

    area.addEventListener("click", () => fileInput.click());
  };

  // --- LAZY LOADING DE IMÁGENES ---
  const lazyLoadImages = () => {
    const images = document.querySelectorAll("img[data-src]");
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute("data-src");
          observer.unobserve(img);
        }
      });
    });

    images.forEach((img) => imageObserver.observe(img));
  };

  // --- FUNCIONES GLOBALES PARA USAR EN OTROS ARCHIVOS ---
  window.EnhancedFeatures = {
    showToast,
    createReactionsContainer,
    showSkeletonLoading,
    lazyLoadImages,
    reactions,
  };

  // Inicializar lazy loading
  lazyLoadImages();

  // Mostrar toast de bienvenida
  setTimeout(() => {
    showToast("¡Bienvenido a la comunidad Monte Sión!", "success");
  }, 1000);
});
