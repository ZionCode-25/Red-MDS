# Instrucciones para Configurar Firebase

## Paso 1: Crear Proyecto en Firebase Console

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Haz clic en "Crear un proyecto" o "Add project"
3. Nombra tu proyecto (ej: "monte-sion-comunidad")
4. Acepta los términos y continúa
5. Puedes habilitar Google Analytics si quieres (opcional)
6. Haz clic en "Crear proyecto"

## Paso 2: Configurar Authentication

1. En el panel izquierdo, haz clic en "Authentication"
2. Ve a la pestaña "Sign-in method"
3. Habilita "Email/Password":
   - Haz clic en "Email/Password"
   - Activa el primer toggle (Email/Password)
   - Guarda los cambios

## Paso 3: Configurar Firestore Database

1. En el panel izquierdo, haz clic en "Firestore Database"
2. Haz clic en "Crear base de datos"
3. Selecciona "Comenzar en modo de prueba" (por ahora)
4. Elige una ubicación cercana (ej: us-central1)
5. Haz clic en "Listo"

## Paso 4: Configurar Storage

1. En el panel izquierdo, haz clic en "Storage"
2. Haz clic en "Comenzar"
3. Acepta las reglas de seguridad por defecto
4. Elige la misma ubicación que Firestore
5. Haz clic en "Listo"

## Paso 5: Obtener Configuración del Proyecto

1. Ve a "Configuración del proyecto" (ícono de engranaje)
2. Baja hasta "Tus apps"
3. Haz clic en el ícono web "</>"
4. Registra tu app con un nombre (ej: "Monte Sion Web")
5. NO marques "También configurar Firebase Hosting"
6. Haz clic en "Registrar app"
7. **COPIA** la configuración que aparece (algo como esto):

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC...",
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto",
  storageBucket: "tu-proyecto.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

## Paso 6: Actualizar tu Código

1. Abre el archivo `firebase-config.js` en tu proyecto
2. Reemplaza los valores de ejemplo con tu configuración real:

```javascript
const firebaseConfig = {
  apiKey: "TU_API_KEY_REAL",
  authDomain: "TU_PROJECT_ID.firebaseapp.com",
  projectId: "TU_PROJECT_ID_REAL",
  storageBucket: "TU_PROJECT_ID.appspot.com",
  messagingSenderId: "TU_SENDER_ID_REAL",
  appId: "TU_APP_ID_REAL"
};
```

## Paso 7: Instalar Firebase SDK (Opcional - CDN ya incluido)

Si prefieres usar npm en lugar de CDN:
```bash
npm install firebase
```

## Paso 8: Probar la Conexión

1. Abre tu aplicación en el navegador
2. Abre las herramientas de desarrollador (F12)
3. Ve a la consola
4. Si no hay errores de Firebase, ¡está funcionando!

## Reglas de Seguridad Recomendadas

### Firestore Rules (después de implementar auth):
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /posts/{postId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && request.auth.uid == resource.data.authorId;
    }
  }
}
```

### Storage Rules:
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /profile-pictures/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /post-images/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## ¡Importante!

- **NO** compartas tu configuración de Firebase públicamente
- Mantén tus claves API seguras
- Las reglas de seguridad son cruciales para proteger tus datos

Una vez que hayas completado estos pasos, ¡estarás listo para continuar con la siguiente tarea de implementación!