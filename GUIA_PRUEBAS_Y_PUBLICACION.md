# FitDay — guía de pruebas y publicación

## 1. Comprobación de las pantallas

- **Inicio:** comprueba que las estadísticas semanales y el volumen se actualizan después de guardar un entrenamiento.
- **Rutinas:** crea una rutina, añade varios días y programa cada ejercicio con series, rango de repeticiones y segundos de descanso. Prueba editar el nombre de un día, duplicarlo y reordenar ejercicios.
- **Entrenar:** inicia un día de rutina; deben aparecer las series planificadas. Introduce kilos y repeticiones, añade notas, guarda y vuelve a entrar para comprobar que se muestra el último registro.
- **Objetivos:** cambia las metas semanales y comprueba que las barras y el mensaje de progreso se actualizan.
- **Mi progreso:** consulta el historial, abre el detalle de las series y selecciona un ejercicio en la gráfica de evolución.
- **Temporizador:** prueba los tiempos rápidos, una duración personalizada, iniciar, pausar y reiniciar. Desde un ejercicio programado, usa el botón de descanso para abrir el temporizador con los segundos establecidos.
- **Perfil:** exporta una copia JSON y comprueba que la importación restaura las rutinas, la programación y los entrenamientos.

La sesión marcada como **EJEMPLO** sirve para comprobar cómo se muestran los registros anteriores. No se contabiliza como actividad real en los objetivos ni en las estadísticas.

## 2. Archivos que forman la aplicación

Los archivos principales están directamente en la raíz del repositorio:

- `index.html`: estructura y navegación principal.
- `styles.css`: diseño adaptable.
- `app.js`: rutinas, programación, sesiones, estadísticas, objetivos y temporizador.
- `manifest.webmanifest`: metadatos de instalación web.
- `favicon.svg`, `fitday-symbol.svg`, `fitday-logo.svg`: identidad visual.
- `gym-hero.webp` y `fitday-brand-board.png`: recursos gráficos.

## 3. Publicar o actualizar con GitHub Pages

1. Abre https://github.com/alvarogarciacano1/Fitday
2. Comprueba que `index.html`, `styles.css` y `app.js` están en la raíz.
3. Abre **Settings → Pages**.
4. En **Build and deployment**, elige **Deploy from a branch**.
5. Selecciona `main` y la carpeta `/(root)`.
6. Pulsa **Save** y espera a que el despliegue termine.
7. Abre https://alvarogarciacano1.github.io/Fitday/ y recarga con Ctrl+F5.

## 4. Almacenamiento

FitDay guarda los datos en `localStorage` del navegador. Permanecen en ese navegador y dispositivo; no se sincronizan automáticamente con otros dispositivos. Utiliza el botón de perfil para exportar una copia JSON.
