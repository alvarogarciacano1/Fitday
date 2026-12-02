# FitDay

Aplicación web estática en español para crear rutinas, registrar sesiones y consultar el progreso. Los datos se guardan en `localStorage` del navegador y dispositivo actual.

## Ejecutar localmente

1. Descarga o clona el proyecto.
2. Abre `index.html` en el navegador o ejecuta `python -m http.server 8000` y visita `http://localhost:8000`.

## Publicar en GitHub Pages

1. Crea un repositorio llamado `fitday` o con el nombre que prefieras.
2. Sube `index.html`, `styles.css`, `script.js` y `README.md` a la raíz.
3. Abre **Settings** → **Pages**.
4. Selecciona **Deploy from a branch**, la rama principal y **/(root)**.
5. Guarda y visita la URL indicada por GitHub Pages.

## Funciones

- Rutinas con varios días y ejercicios configurables.
- Registro de peso y repeticiones por serie.
- Historial persistente y temporizador.
- Objetivos, perfil, unidades y tema.
- Límites personalizados de niveles por ejercicio.
- Exportación e importación JSON.
- Diseño responsive y validaciones básicas.

## Limitaciones

Los datos no se sincronizan entre dispositivos ni se envían a ningún servidor. Exporta una copia JSON desde Ajustes para conservarlos. La unidad lb no convierte automáticamente datos existentes.
