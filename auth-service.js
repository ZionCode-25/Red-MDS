// Servicio de Autenticación para la Iglesia Monte Sión
import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

class AuthService {
  constructor() {
    this.currentUser = null;
    this.authStateListeners = [];
    this.googleProvider = new GoogleAuthProvider();

    // Configurar el proveedor de Google
    this.googleProvider.addScope("email");
    this.googleProvider.addScope("profile");

    // Escuchar cambios en el estado de autenticación
    this.initAuthStateListener();
  }

  // --- MÉTODOS DE AUTENTICACIÓN ---

  /**
   * Registrar nuevo usuario con email y contraseña
   */
  async signUp(email, password, displayName, role = "miembro") {
    try {
      // Crear usuario en Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      // Actualizar el perfil con el nombre
      await updateProfile(user, {
        displayName: displayName,
      });

      // Crear perfil de usuario en Firestore
      await this.createUserProfile(user, { displayName, role });

      console.log("✅ Usuario registrado exitosamente:", user.email);
      return { success: true, user };
    } catch (error) {
      console.error("❌ Error al registrar usuario:", error);
      return { success: false, error: this.getErrorMessage(error) };
    }
  }

  /**
   * Iniciar sesión con email y contraseña
   */
  async signIn(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      console.log("✅ Usuario autenticado exitosamente:", user.email);
      return { success: true, user };
    } catch (error) {
      console.error("❌ Error al iniciar sesión:", error);
      return { success: false, error: this.getErrorMessage(error) };
    }
  }

  /**
   * Iniciar sesión con Google
   */
  async signInWithGoogle() {
    try {
      const result = await signInWithPopup(auth, this.googleProvider);
      const user = result.user;

      // Verificar si es la primera vez que se registra
      const userProfile = await this.getUserProfile(user.uid);
      if (!userProfile) {
        // Crear perfil para nuevo usuario de Google
        await this.createUserProfile(user, {
          displayName: user.displayName,
          role: "miembro",
        });
      }

      console.log("✅ Usuario autenticado con Google:", user.email);
      return { success: true, user };
    } catch (error) {
      console.error("❌ Error al iniciar sesión con Google:", error);
      return { success: false, error: this.getErrorMessage(error) };
    }
  }

  /**
   * Cerrar sesión
   */
  async signOut() {
    try {
      await signOut(auth);
      this.currentUser = null;
      console.log("✅ Sesión cerrada exitosamente");
      return { success: true };
    } catch (error) {
      console.error("❌ Error al cerrar sesión:", error);
      return { success: false, error: this.getErrorMessage(error) };
    }
  }

  /**
   * Enviar email de recuperación de contraseña
   */
  async sendPasswordReset(email) {
    try {
      await sendPasswordResetEmail(auth, email);
      console.log("✅ Email de recuperación enviado a:", email);
      return { success: true };
    } catch (error) {
      console.error("❌ Error al enviar email de recuperación:", error);
      return { success: false, error: this.getErrorMessage(error) };
    }
  }

  // --- MÉTODOS DE PERFIL DE USUARIO ---

  /**
   * Crear perfil de usuario en Firestore
   */
  async createUserProfile(user, additionalData = {}) {
    try {
      const userRef = doc(db, "users", user.uid);
      const userProfile = {
        uid: user.uid,
        email: user.email,
        displayName: additionalData.displayName || user.displayName || "",
        photoURL: user.photoURL || "",
        role: additionalData.role || "miembro",
        bio: additionalData.bio || "",
        joinDate: new Date(),
        isEmailVerified: user.emailVerified,
        isApproved: true, // Por ahora aprobamos automáticamente
        lastActive: new Date(),
      };

      await setDoc(userRef, userProfile);
      console.log("✅ Perfil de usuario creado en Firestore");
      return userProfile;
    } catch (error) {
      console.error("❌ Error al crear perfil de usuario:", error);
      throw error;
    }
  }

  /**
   * Obtener perfil de usuario desde Firestore
   */
  async getUserProfile(uid) {
    try {
      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        return userSnap.data();
      } else {
        return null;
      }
    } catch (error) {
      console.error("❌ Error al obtener perfil de usuario:", error);
      return null;
    }
  }

  /**
   * Actualizar perfil de usuario
   */
  async updateUserProfile(uid, updates) {
    try {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, {
        ...updates,
        lastActive: new Date(),
      });

      console.log("✅ Perfil de usuario actualizado");
      return { success: true };
    } catch (error) {
      console.error("❌ Error al actualizar perfil:", error);
      return { success: false, error: this.getErrorMessage(error) };
    }
  }

  // --- MÉTODOS DE ESTADO ---

  /**
   * Obtener usuario actual
   */
  getCurrentUser() {
    return this.currentUser;
  }

  /**
   * Verificar si el usuario está autenticado
   */
  isAuthenticated() {
    return this.currentUser !== null;
  }

  /**
   * Agregar listener para cambios en el estado de autenticación
   */
  onAuthStateChanged(callback) {
    this.authStateListeners.push(callback);
  }

  /**
   * Inicializar listener de estado de autenticación
   */
  initAuthStateListener() {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Usuario autenticado - obtener perfil completo
        const userProfile = await this.getUserProfile(user.uid);
        this.currentUser = {
          ...user,
          profile: userProfile,
        };
        console.log("👤 Usuario autenticado:", user.email);
      } else {
        // Usuario no autenticado
        this.currentUser = null;
        console.log("👤 Usuario no autenticado");
      }

      // Notificar a todos los listeners
      this.authStateListeners.forEach((callback) => {
        callback(this.currentUser);
      });
    });
  }

  // --- UTILIDADES ---

  /**
   * Convertir códigos de error de Firebase a mensajes amigables
   */
  getErrorMessage(error) {
    const errorMessages = {
      "auth/user-not-found": "No existe una cuenta con este email.",
      "auth/wrong-password": "Contraseña incorrecta.",
      "auth/email-already-in-use": "Ya existe una cuenta con este email.",
      "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
      "auth/invalid-email": "El formato del email no es válido.",
      "auth/user-disabled": "Esta cuenta ha sido deshabilitada.",
      "auth/too-many-requests":
        "Demasiados intentos fallidos. Intenta más tarde.",
      "auth/network-request-failed": "Error de conexión. Verifica tu internet.",
      "auth/popup-closed-by-user": "Ventana de Google cerrada por el usuario.",
      "auth/cancelled-popup-request": "Solicitud de popup cancelada.",
    };

    return errorMessages[error.code] || `Error: ${error.message}`;
  }
}

// Crear instancia única del servicio
const authService = new AuthService();

// Exportar la instancia
export default authService;
