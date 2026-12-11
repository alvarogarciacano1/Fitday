# FitDay — guía de pruebas y publicación

## 1. Probar la aplicación

1. Abre https://alvarogarciacano1.github.io/Fitday/ en un navegador actualizado.
2. Entra en **Rutinas** y crea una rutina de prueba con dos o más días.
3. Añade ejercicios y abre uno de los días para iniciar el entrenamiento.
4. Registra peso y repeticiones en varias series y guarda la sesión.
5. Vuelve a iniciar ese ejercicio: debe aparecer el último registro y permitir copiar sus valores.
6. Comprueba los apartados **Objetivos**, **Mi progreso** y **Temporizador**.
7. Recarga la página y comprueba que tus datos siguen guardados.
8. Repite la prueba en una ventana estrecha o en un móvil.

La sesión que aparece marcada como **EJEMPLO** sirve para probar la consulta del último entrenamiento. No cuenta en los objetivos ni en las estadísticas de actividad real.

## 2. Archivos que forman la aplicación

Los archivos principales están directamente en la raíz del repositorio:

- `index.html`: estructura de la web.
- `styles.css`: diseño y adaptación a pantallas.
- `app.js`: navegación, rutinas, registros, estadísticas y temporizador.
- `manifest.webmanifest`: metadatos de instalación web.
- `favicon.svg`, `fitday-symbol.svg`, `fitday-logo.svg`: identidad visual.
- `gym-hero.webp` y `fitday-brand-board.png`: recursos gráficos.

**Importante:** el archivo JavaScript que carga `index.html` es `app.js`.

## 3. Publicar o actualizar con GitHub Pages

1. Abre el repositorio https://github.com/alvarogarciacano1/Fitday
2. Sube los archivos nuevos o modificados manteniendo `index.html` en la raíz.
3. Abre **Settings → Pages**.
4. En **Build and deployment**, elige **Deploy from a branch**.
5. Selecciona `main` y la carpeta `/(root)`.
6. Pulsa **Save**.
7. Comprueba la publicación en https://alvarogarciacano1.github.io/Fitday/

Cuando se actualizan archivos en `main`, GitHub Pages vuelve a publicar el sitio automáticamente.

## 4. Datos guardados

FitDay utiliza `localStorage`. Los datos permanecen en el mismo navegador y dispositivo; no se sincronizan automáticamente con otros dispositivos. Utiliza la exportación JSON del perfil para guardar una copia de seguridad.

Antes de entregar, prueba las funciones principales y comprueba que la página publicada se abre correctamente.
