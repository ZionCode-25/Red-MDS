// Importar Firebase y AuthService
import { auth, db, storage } from "./firebase-config.js";
import authService from "./auth-service.js";

// Prueba de conexión Firebase
console.log("🔥 Firebase inicializado correctamente");
console.log("Auth:", auth);
console.log("Firestore:", db);
console.log("Storage:", storage);

document.addEventListener("DOMContentLoaded", () => {
  // --- ELEMENTOS DEL DOM ---
  const feedContainer = document.getElementById("feed-container");
  const postTextarea = document.getElementById("post-textarea");
  const publishBtn = document.getElementById("publish-post-btn");
  const fileUpload = document.getElementById("file-upload");
  const imagePreviewContainer = document.getElementById(
    "image-preview-container"
  );

  // --- ESTADO DE AUTENTICACIÓN ---
  let currentUser = null;

  // --- LISTENER DE AUTENTICACIÓN ---
  authService.onAuthStateChanged((user) => {
    currentUser = user;
    console.log(
      "👤 Estado de autenticación cambió:",
      user ? user.email : "No autenticado"
    );

    // Actualizar interfaz según el estado de autenticación
    updateUIForAuthState();
  });

  // --- FUNCIÓN PARA ACTUALIZAR UI SEGÚN AUTENTICACIÓN ---
  const updateUIForAuthState = () => {
    if (currentUser) {
      // Usuario autenticado - mostrar feed
      console.log("✅ Usuario autenticado, mostrando feed");
      updatePostCreatorUI();
    } else {
      // Usuario no autenticado - mostrar login
      console.log("❌ Usuario no autenticado, se requiere login");
      updatePostCreatorUIForGuest();
    }
  };

  // --- FUNCIÓN PARA ACTUALIZAR EL CREADOR DE POSTS ---
  const updatePostCreatorUI = () => {
    if (!currentUser) return;

    const userProfile = currentUser.profile || {};
    const displayName =
      userProfile.displayName || currentUser.displayName || "Usuario";
    const photoURL =
      userProfile.photoURL ||
      currentUser.photoURL ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(
        displayName
      )}&background=4f46e5&color=fff`;

    // Actualizar avatar del creador de posts
    const creatorAvatar = document.querySelector(
      ".post-creator-header .user-avatar"
    );
    if (creatorAvatar) {
      creatorAvatar.src = photoURL;
      creatorAvatar.alt = `Avatar de ${displayName}`;
    }

    // Actualizar placeholder del textarea
    if (postTextarea) {
      postTextarea.placeholder = `¿Qué estás pensando, ${displayName}?`;
    }

    // Mostrar el creador de posts
    const postCreatorCard = document.querySelector(".post-creator-card");
    if (postCreatorCard) {
      postCreatorCard.style.display = "block";
    }
  };

  // --- FUNCIÓN PARA ACTUALIZAR UI PARA INVITADOS ---
  const updatePostCreatorUIForGuest = () => {
    // Ocultar el creador de posts para usuarios no autenticados
    const postCreatorCard = document.querySelector(".post-creator-card");
    if (postCreatorCard) {
      postCreatorCard.style.display = "none";
    }
  };

  // --- ESTADO TEMPORAL ---
  let newPostImage = null; // Guardará la imagen seleccionada para el nuevo post

  // --- BASE DE DATOS SIMULADA ---
  // En una aplicación real, esto vendría de un servidor.
  let posts = [
    {
      id: 1,
      authorName: "Pastor Juan",
      avatar: "https://i.pravatar.cc/50?u=pastor",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      content:
        "¡Qué bendición el servicio de hoy! Damos gracias a Dios por cada uno de los que vinieron. Les recordamos que el próximo sábado tenemos nuestra jornada de evangelización. ¡No falten!",
      image:
        "https://images.unsplash.com/photo-1507692049790-de5866871c35?q=80&w=1740&auto=format&fit=crop",
      likes: 15,
      isLikedByUser: false,
      isEditing: false, // Propiedad para controlar el modo edición
      comments: [
        {
          id: 101,
          authorName: "Ana",
          avatar: "https://i.pravatar.cc/50?u=ana",
          text: "¡Amén! Estuvo hermoso.",
        },
        {
          id: 102,
          authorName: "Carlos",
          avatar: "https://i.pravatar.cc/50?u=carlos",
          text: "Allí estaremos el sábado, ¡con toda la familia!",
        },
      ],
    },
    {
      id: 2,
      authorName: "Líder de Jóvenes",
      avatar: "https://i.pravatar.cc/50?u=liderjovenes",
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
      content:
        "¡La reunión de jóvenes de este viernes estuvo increíble! 🔥 Gracias a todos por participar. Miren algunas fotos del evento.",
      image:
        "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?q=80&w=1682&auto=format&fit=crop",
      likes: 23,
      isLikedByUser: true, // Ejemplo de un post que ya le gustó al usuario
      isEditing: false,
      comments: [],
    },
  ];

  // --- FUNCIÓN PARA FORMATEAR TIMESTAMPS ---
  const formatTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 5) return "ahora mismo";

    const timeUnits = [
      { unit: "año", seconds: 31536000 },
      { unit: "mes", seconds: 2592000 },
      { unit: "día", seconds: 86400 },
      { unit: "hora", seconds: 3600 },
      { unit: "minuto", seconds: 60 },
    ];

    for (const { unit, seconds: unitSeconds } of timeUnits) {
      const interval = Math.floor(seconds / unitSeconds);
      if (interval >= 1) {
        // Manejo simple de plurales en español
        if (unit === "mes") {
          return `hace ${interval} ${unit}${interval > 1 ? "es" : ""}`;
        }
        return `hace ${interval} ${unit}${interval > 1 ? "s" : ""}`;
      }
    }
    return `hace ${Math.floor(seconds)} segundos`;
  };

  // --- FUNCIÓN PARA RENDERIZAR LOS COMENTARIOS DE UN POST ---
  const renderComments = (post) => {
    if (post.isEditing) return ""; // No mostrar comentarios en modo edición

    const commentsHTML = post.comments
      .map((comment) => {
        // Verificar si el comentario es del usuario actual para mostrar opciones
        const isOwnComment =
          currentUser && comment.authorId === currentUser.uid;
        const commentOptionsHTML = isOwnComment
          ? `
            <div class="comment-options">
              <button type="button" class="comment-options-btn" aria-label="Opciones de comentario">
                <i class="fas fa-ellipsis-h" aria-hidden="true"></i>
              </button>
              <div class="comment-options-menu" role="menu">
                <button type="button" class="edit-comment-btn" role="menuitem" data-comment-id="${comment.id}">Editar</button>
                <button type="button" class="delete-comment-btn" role="menuitem" data-comment-id="${comment.id}">Eliminar</button>
              </div>
            </div>
          `
          : "";

        return `
            <li class="comment" data-comment-id="${comment.id}">
                <img src="${comment.avatar}" alt="Avatar de ${
          comment.authorName
        }" class="user-avatar">
                <div class="comment-bubble">
                    <span class="author-name">${comment.authorName}</span>
                    <p class="comment-text">${comment.text}</p>
                    <span class="comment-timestamp">${formatTimeAgo(
                      comment.timestamp || new Date()
                    )}</span>
                </div>
                ${commentOptionsHTML}
            </li>
          `;
      })
      .join("");

    return `<ul class="comments-list">${commentsHTML}</ul>`;
  };

  // --- FUNCIÓN PARA RENDERIZAR LOS POSTS ---
  const renderPosts = () => {
    feedContainer.innerHTML = ""; // Limpiamos el contenedor para evitar duplicados

    posts.forEach((post) => {
      const postElement = document.createElement("article");
      postElement.classList.add("post-card");
      postElement.dataset.postId = post.id; // Guardamos el ID en el elemento

      // Clases y texto dinámicos para el botón de "Me gusta"
      const likedClass = post.isLikedByUser ? "liked" : "";
      const likeIcon = post.isLikedByUser ? "fas" : "far";

      // Construcción del cuerpo del post (contenido, pie de página, comentarios)
      let postBodyHTML;
      if (post.isEditing) {
        postBodyHTML = `
                    <div class="post-content">
                        <textarea class="post-edit-textarea" aria-label="Editar contenido de la publicación" rows="4">${post.content}</textarea>
                    </div>
                    <div class="post-footer">
                        <button type="button" class="action-btn cancel-edit-btn" aria-label="Cancelar edición">Cancelar</button>
                        <button type="button" class="publish-btn save-edit-btn" aria-label="Guardar cambios">Guardar</button>
                    </div>
                `;
      } else {
        postBodyHTML = `
                    <div class="post-content">
                        <p>${post.content}</p>
                        ${
                          post.image
                            ? `<img src="${post.image}" alt="Imagen compartida por ${post.authorName}" class="post-image">`
                            : ""
                        }
                    </div>
                    <div class="post-footer" role="group" aria-label="Acciones de publicación">
                        <button type="button" class="footer-action like-btn ${likedClass}" aria-label="${
          post.isLikedByUser ? "Quitar me gusta" : "Me gusta"
        }" aria-pressed="${post.isLikedByUser}">
                            <i class="${likeIcon} fa-heart" aria-hidden="true"></i> Me gusta (${
          post.likes
        })
                        </button>
                        <button type="button" class="footer-action" aria-label="Comentar publicación">
                            <i class="far fa-comment" aria-hidden="true"></i> Comentar
                        </button>
                        <button type="button" class="footer-action" aria-label="Compartir publicación">
                            <i class="far fa-share-square" aria-hidden="true"></i> Compartir
                        </button>
                    </div>
                    <div class="comments-section">
                        ${renderComments(post)}
                        ${
                          currentUser
                            ? `
                        <form class="comment-form" aria-label="Agregar comentario">
                            <img src="${
                              currentUser.profile?.photoURL ||
                              currentUser.photoURL ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                currentUser.profile?.displayName ||
                                  currentUser.displayName ||
                                  "Usuario"
                              )}&background=4f46e5&color=fff`
                            }" alt="Tu avatar" class="user-avatar">
                            <input type="text" class="comment-input" placeholder="Escribe un comentario..." required aria-label="Escribir comentario">
                            <button type="submit" class="comment-submit-btn" aria-label="Enviar comentario">
                                <i class="fas fa-paper-plane" aria-hidden="true"></i>
                            </button>
                        </form>
                        `
                            : `
                        <div class="comment-form-placeholder">
                            <p>Inicia sesión para comentar</p>
                        </div>
                        `
                        }
                    </div>
                `;
      }

      postElement.innerHTML = `
                <div class="post-header">
                    <img src="${post.avatar}" alt="Avatar de ${
        post.authorName
      }" class="user-avatar">
                    <div class="post-author-info">
                        <span class="author-name">${post.authorName}</span>
                        <span class="post-timestamp">${formatTimeAgo(
                          post.timestamp
                        )}</span>
                    </div>
                    <!-- Menú de opciones -->
                    <div class="post-options">
                        <button type="button" class="post-options-btn" aria-label="Opciones de publicación" aria-expanded="false" aria-haspopup="true">
                            <i class="fas fa-ellipsis-h" aria-hidden="true"></i>
                        </button>
                        <div class="post-options-menu" role="menu" aria-label="Opciones de publicación">
                            <button type="button" class="edit-post-btn" role="menuitem">Editar</button>
                            <button type="button" class="delete-post-btn" role="menuitem">Eliminar</button>
                        </div>
                    </div>
                </div>
                ${postBodyHTML}
            `;
      feedContainer.appendChild(postElement);
    });
  };

  // --- MANEJO DE NUEVAS PUBLICACIONES ---
  publishBtn.addEventListener("click", () => {
    // Verificar que el usuario esté autenticado
    if (!currentUser) {
      alert("Debes iniciar sesión para publicar");
      return;
    }

    const content = postTextarea.value.trim();
    // Permitir publicar solo imagen, solo texto, o ambos
    if (!content && !newPostImage) return;

    // Usar datos del usuario autenticado
    const userProfile = currentUser.profile || {};
    const newPost = {
      id: Date.now(), // ID único basado en la fecha actual
      authorId: currentUser.uid, // ID del usuario autenticado
      authorName:
        userProfile.displayName || currentUser.displayName || "Usuario",
      avatar:
        userProfile.photoURL ||
        currentUser.photoURL ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(
          userProfile.displayName || "Usuario"
        )}&background=4f46e5&color=fff`,
      timestamp: new Date(),
      content: content,
      image: newPostImage, // Añadimos la imagen seleccionada
      likes: 0,
      isLikedByUser: false,
      isEditing: false,
      comments: [],
    };

    posts.unshift(newPost); // Añade el nuevo post al principio del array
    resetPostCreator(); // Limpia el creador de posts
    renderPosts(); // Vuelve a renderizar todos los posts
  });

  // --- MANEJO DE ACCIONES EN EL FEED (usando delegación de eventos) ---
  feedContainer.addEventListener("click", (e) => {
    const target = e.target;
    const postCard = target.closest(".post-card");
    if (!postCard) return; // Si el clic no fue dentro de un post, no hacer nada

    const postId = parseInt(postCard.dataset.postId);
    const post = posts.find((p) => p.id === postId);

    // --- Manejo de "Me Gusta" ---
    if (target.closest(".like-btn")) {
      post.isLikedByUser = !post.isLikedByUser; // Invierte el estado
      post.likes += post.isLikedByUser ? 1 : -1; // Suma o resta un like
      renderPosts(); // Vuelve a renderizar para actualizar la UI
      return;
    }

    // --- Manejo de Menú de Opciones de Post ---
    if (target.closest(".post-options-btn")) {
      const button = target.closest(".post-options-btn");
      const menu = postCard.querySelector(".post-options-menu");
      const isOpen = menu.classList.contains("show");

      menu.classList.toggle("show");
      button.setAttribute("aria-expanded", !isOpen);
      return;
    }

    // --- Manejo de Menú de Opciones de Comentario ---
    if (target.closest(".comment-options-btn")) {
      const button = target.closest(".comment-options-btn");
      const comment = button.closest(".comment");
      const menu = comment.querySelector(".comment-options-menu");
      const isOpen = menu.classList.contains("show");

      // Cerrar otros menús de comentarios abiertos
      document
        .querySelectorAll(".comment-options-menu.show")
        .forEach((otherMenu) => {
          if (otherMenu !== menu) {
            otherMenu.classList.remove("show");
          }
        });

      menu.classList.toggle("show");
      return;
    }

    // --- Manejo de Eliminar Post ---
    if (target.closest(".delete-post-btn")) {
      if (confirm("¿Estás seguro de que quieres eliminar esta publicación?")) {
        posts = posts.filter((p) => p.id !== postId);
        renderPosts();
      }
      return;
    }

    // --- Manejo de Eliminar Comentario ---
    if (target.closest(".delete-comment-btn")) {
      const commentId = parseInt(target.dataset.commentId);
      if (confirm("¿Estás seguro de que quieres eliminar este comentario?")) {
        post.comments = post.comments.filter((c) => c.id !== commentId);
        renderPosts();
      }
      return;
    }

    // --- Manejo de Editar Comentario ---
    if (target.closest(".edit-comment-btn")) {
      const commentId = parseInt(target.dataset.commentId);
      const comment = post.comments.find((c) => c.id === commentId);
      const commentElement = postCard.querySelector(
        `[data-comment-id="${commentId}"]`
      );
      const commentTextElement = commentElement.querySelector(".comment-text");

      // Cerrar el menú de opciones
      const menu = commentElement.querySelector(".comment-options-menu");
      menu.classList.remove("show");

      // Crear input de edición
      const originalText = comment.text;
      commentTextElement.innerHTML = `
        <input type="text" class="comment-edit-input" value="${originalText}" />
        <div class="comment-edit-actions">
          <button type="button" class="comment-save-btn" data-comment-id="${commentId}">Guardar</button>
          <button type="button" class="comment-cancel-btn" data-comment-id="${commentId}">Cancelar</button>
        </div>
      `;

      // Enfocar el input
      const input = commentTextElement.querySelector(".comment-edit-input");
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
      return;
    }

    // --- Manejo de Guardar Edición de Comentario ---
    if (target.closest(".comment-save-btn")) {
      const commentId = parseInt(target.dataset.commentId);
      const comment = post.comments.find((c) => c.id === commentId);
      const commentElement = postCard.querySelector(
        `[data-comment-id="${commentId}"]`
      );
      const input = commentElement.querySelector(".comment-edit-input");
      const newText = input.value.trim();

      if (newText) {
        comment.text = newText;
        renderPosts();
      }
      return;
    }

    // --- Manejo de Cancelar Edición de Comentario ---
    if (target.closest(".comment-cancel-btn")) {
      renderPosts(); // Simplemente re-renderizar para cancelar la edición
      return;
    }

    // --- Manejo de Iniciar Edición de Post ---
    if (target.closest(".edit-post-btn")) {
      // Cerramos el menú de opciones
      const menu = postCard.querySelector(".post-options-menu");
      const button = postCard.querySelector(".post-options-btn");
      menu.classList.remove("show");
      button.setAttribute("aria-expanded", "false");

      post.isEditing = true;
      renderPosts();
      // Ponemos el foco en el textarea
      setTimeout(() => {
        const textarea = postCard.querySelector(".post-edit-textarea");
        if (textarea) {
          textarea.focus();
          textarea.setSelectionRange(
            textarea.value.length,
            textarea.value.length
          );
        }
      }, 100);
      return;
    }

    // --- Manejo de Guardar Edición de Post ---
    if (target.closest(".save-edit-btn")) {
      const newContent = postCard
        .querySelector(".post-edit-textarea")
        .value.trim();
      post.content = newContent;
      post.isEditing = false;
      renderPosts();
      return;
    }

    // --- Manejo de Cancelar Edición de Post ---
    if (target.closest(".cancel-edit-btn")) {
      post.isEditing = false;
      renderPosts();
      return;
    }
  });

  // --- MANEJO DE ENVÍO DE COMENTARIOS (usando delegación de eventos) ---
  feedContainer.addEventListener("submit", (e) => {
    // Prevenimos que la página se recargue al enviar el formulario
    e.preventDefault();

    const form = e.target;
    if (form.classList.contains("comment-form")) {
      // Verificar que el usuario esté autenticado
      if (!currentUser) {
        alert("Debes iniciar sesión para comentar");
        return;
      }

      const postCard = form.closest(".post-card");
      const postId = parseInt(postCard.dataset.postId);
      const post = posts.find((p) => p.id === postId);
      const input = form.querySelector(".comment-input");
      const commentText = input.value.trim();

      if (commentText && post) {
        // Usar datos del usuario autenticado
        const userProfile = currentUser.profile || {};
        const newComment = {
          id: Date.now(),
          authorId: currentUser.uid,
          authorName:
            userProfile.displayName || currentUser.displayName || "Usuario",
          avatar:
            userProfile.photoURL ||
            currentUser.photoURL ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(
              userProfile.displayName || "Usuario"
            )}&background=4f46e5&color=fff`,
          text: commentText,
          timestamp: new Date(),
        };
        post.comments.push(newComment);
        renderPosts(); // Re-renderizar para mostrar el nuevo comentario
      }
    }
  });

  // --- CERRAR MENÚS AL HACER CLIC FUERA ---
  document.addEventListener(
    "click",
    (e) => {
      // Si el clic NO fue en un botón de opciones de post
      if (!e.target.closest(".post-options-btn")) {
        // Cierra todos los menús de post que estén abiertos
        document.querySelectorAll(".post-options-menu.show").forEach((menu) => {
          // A menos que el clic sea dentro del propio menú
          if (!menu.contains(e.target)) {
            menu.classList.remove("show");
            // Actualizar ARIA del botón correspondiente
            const postCard = menu.closest(".post-card");
            const button = postCard.querySelector(".post-options-btn");
            button.setAttribute("aria-expanded", "false");
          }
        });
      }

      // Si el clic NO fue en un botón de opciones de comentario
      if (!e.target.closest(".comment-options-btn")) {
        // Cierra todos los menús de comentario que estén abiertos
        document
          .querySelectorAll(".comment-options-menu.show")
          .forEach((menu) => {
            // A menos que el clic sea dentro del propio menú
            if (!menu.contains(e.target)) {
              menu.classList.remove("show");
            }
          });
      }
    },
    true
  ); // Usamos 'capturing' para que se ejecute antes que otros eventos

  // --- MANEJO DE SUBIDA DE IMÁGENES ---
  fileUpload.addEventListener("change", () => {
    const file = fileUpload.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        newPostImage = e.target.result; // Guardamos la imagen como Data URL
        imagePreviewContainer.innerHTML = `
                    <img id="image-preview" src="${newPostImage}" alt="Previsualización de imagen seleccionada">
                    <button type="button" id="remove-image-btn" aria-label="Eliminar imagen seleccionada">&times;</button>
                `;
        imagePreviewContainer.style.display = "block";

        // Añadimos el evento para el botón de eliminar
        document
          .getElementById("remove-image-btn")
          .addEventListener("click", resetPostCreator);
      };
      reader.readAsDataURL(file);
    }
  });

  // --- FUNCIÓN PARA LIMPIAR EL CREADOR DE POSTS ---
  const resetPostCreator = () => {
    postTextarea.value = "";
    newPostImage = null;
    fileUpload.value = ""; // Resetea el input de archivo
    imagePreviewContainer.innerHTML = "";
    imagePreviewContainer.style.display = "none";
  };

  // --- RENDERIZADO INICIAL ---
  renderPosts();
});
