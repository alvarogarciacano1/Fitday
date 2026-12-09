# FitDay — guía de pruebas y publicación

## 1. Probar la aplicación
1. Descarga y descomprime el ZIP.
2. Abre `index.html` con Chrome o Edge.
3. Crea una rutina de prueba, añade ejercicios y registra pesos y repeticiones.
4. Comprueba que al volver a entrenar aparece el último registro.
5. Prueba objetivos, estadísticas, temporizador y exportación de datos.

## 2. Subir a GitHub
Esta versión está preparada con todos los archivos en la raíz para que la subida desde la web de GitHub sea sencilla.
1. Abre tu repositorio `Fitday` en GitHub.
2. Ve a **Add file → Upload files** (o al enlace **uploading an existing file** si está vacío).
3. Descomprime este ZIP y entra en la carpeta resultante.
4. Selecciona todo el contenido de la carpeta (Ctrl+A) y arrástralo al área de subida de GitHub.
5. En **Commit changes**, escribe `Actualizar FitDay para GitHub Pages` y confirma en la rama `main`.
6. Comprueba que `index.html`, `styles.css`, `app.js`, `favicon.svg`, `fitday-symbol.svg`, `gym-hero.webp` y `manifest.webmanifest` están directamente en la página principal del repositorio.

## 3. Activar GitHub Pages
1. En tu repositorio, abre **Settings**.
2. En la columna izquierda, entra en **Pages**.
3. En **Build and deployment**, elige **Deploy from a branch**.
4. En **Branch**, selecciona `main` y la carpeta `/(root)`.
5. Pulsa **Save**.
6. Espera a que termine el despliegue. En Pages aparecerá el enlace **Visit site**.

El enlace para este repositorio tendrá esta forma: `https://alvarogarciacano1.github.io/Fitday/`.

## 4. Comprobación final
Abre el enlace público y revisa que se ven los estilos, el logotipo y las pantallas. Prueba crear una rutina, guardar un entrenamiento y recargar la página. Los datos se guardan en el almacenamiento local del navegador, no se sincronizan entre dispositivos.
