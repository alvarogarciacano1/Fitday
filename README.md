# FitDay — Entrena. Registra. Progresa.

Aplicación web de entrenamiento creada con **HTML, CSS y JavaScript**, sin frameworks ni servicios de pago. Está preparada para abrirse localmente y publicarse en GitHub Pages.

## Qué incluye

- Inicio con resumen semanal y accesos rápidos.
- Rutinas personalizadas con días y ejercicios editables.
- Registro de entrenamientos libres o iniciados desde una rutina.
- Registro por serie de peso (kg) y repeticiones.
- Consulta y copia de los valores del último entrenamiento de cada ejercicio.
- Estimación de 1RM y rangos motivacionales: Novato, Normal, Fuerte, Élite, Supremo y Dios.
- Límites de rango configurables por ejercicio.
- Objetivos semanales de minutos y sesiones.
- Historial y estadísticas de progreso, con detalle de las series guardadas.
- Temporizador con varias duraciones.
- Diseño adaptable a móvil, tablet y ordenador.
- Copia de seguridad mediante exportación e importación JSON.
- Persistencia con `localStorage`.

## Estructura de archivos

Todos los archivos de esta versión están en la raíz del repositorio para facilitar la subida desde GitHub web:

```text
FitDay/
├── index.html
├── styles.css
├── app.js
├── manifest.webmanifest
├── favicon.svg
├── fitday-logo.svg
├── fitday-symbol.svg
├── gym-hero.webp
├── fitday-brand-board.png
├── .nojekyll
├── README.md
└── GUIA_PRUEBAS_Y_PUBLICACION.md
```

## Cómo abrir FitDay en tu ordenador

1. Descarga y descomprime el ZIP.
2. Entra en la carpeta `FitDay`.
3. Abre `index.html` con Chrome, Edge, Firefox o Safari.
4. No hace falta instalar nada ni conectarse a una base de datos.

También puedes usar un servidor local gratuito como la extensión **Live Server** de Visual Studio Code, pero no es obligatorio.

## Cómo probar el registro de pesos

La aplicación incluye un entrenamiento de demostración con press banca: 60 kg × 6, 60 kg × 6 y 60 kg × 5.

1. Entra en **Entrenar** o inicia un día desde **Rutinas**.
2. En el ejercicio Press banca, verás las series de la última sesión.
3. Pulsa **Copiar última sesión** para usar esos valores como punto de partida.
4. Modifica el peso o las repeticiones y guarda el entrenamiento.
5. Vuelve a iniciar una sesión con Press banca para comprobar que aparece el último registro guardado.

### Rangos de fuerza

FitDay estima la repetición máxima (e1RM) con la fórmula de Epley: `peso × (1 + repeticiones / 30)`, usando series de hasta 10 repeticiones. Los límites iniciales de demostración para Press banca son 40, 90, 105, 120 y 130 kg de e1RM. Los demás ejercicios no reciben una clasificación hasta que configures sus propios límites. Con los límites de demostración de Press banca:

- 60 kg × 6 repeticiones estima 72 kg de e1RM y aparece como **Normal**.
- 110 kg × 6 repeticiones estima 132 kg de e1RM y aparece como **Dios**.

Los rangos son una mecánica de motivación del proyecto, no una clasificación oficial. No permiten comparar justamente a todas las personas y deben ajustarse para cada ejercicio y contexto.

## Dónde se guardan los datos

Las rutinas, el perfil, los objetivos y las sesiones se guardan en `localStorage` del navegador. No se envían a ningún servidor. Por tanto:

- Los datos permanecen en el mismo navegador y dispositivo mientras no se borren sus datos locales.
- Abrir la web desde otro móvil u ordenador no sincroniza los entrenamientos.
- Publicar el código en GitHub Pages no publica los registros personales del usuario.
- No introduzcas datos personales sensibles.

## Tecnologías

- HTML5 para la estructura.
- CSS3 para los estilos y el diseño responsive.
- JavaScript para la interacción, el temporizador, los cálculos y el almacenamiento local.
- SVG y WebP/PNG para los recursos gráficos.

No necesita servidor, API, claves privadas ni dependencias externas. Desde el perfil puedes descargar una copia JSON o importar una copia anterior.

## Publicación

Sigue los pasos de `GUIA_PRUEBAS_Y_PUBLICACION.md`. El archivo de entrada de la web es `index.html` y está en la raíz del proyecto.
