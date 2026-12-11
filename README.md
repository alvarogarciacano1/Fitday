# FitDay — Entrena. Registra. Progresa.

FitDay es una aplicación web en español para organizar rutinas de fuerza, anotar pesos y repeticiones por serie y consultar la evolución de los entrenamientos. Está construida con HTML, CSS y JavaScript, sin frameworks, servidor ni servicios de pago.

## Funciones

- Panel de inicio con resumen de la actividad y objetivos semanales.
- Creación de rutinas con varios días y ejercicios personalizados.
- Entrenamientos libres o iniciados desde un día de una rutina.
- Registro individual de peso (kg) y repeticiones en cada serie.
- Consulta y copia de la última sesión de cada ejercicio.
- Historial de entrenamientos y estadísticas.
- Estimación orientativa de 1RM con la fórmula de Epley y niveles motivacionales.
- Límites de nivel configurables por ejercicio.
- Objetivos semanales de minutos y sesiones.
- Temporizador con varias duraciones.
- Exportación e importación de copias de seguridad JSON.
- Diseño adaptable a móviles, tablets y ordenadores.

## Archivos del proyecto

Todos los archivos necesarios están en la raíz del repositorio:

```text
Fitday/
├── index.html
├── styles.css
├── app.js
├── manifest.webmanifest
├── favicon.svg
├── fitday-logo.svg
├── fitday-symbol.svg
├── gym-hero.webp
├── fitday-brand-board.png
├── README.md
└── GUIA_PRUEBAS_Y_PUBLICACION.md
```

El archivo que carga la aplicación es **app.js**. No es necesario instalar ni compilar nada.

## Ejecutar en local

1. Descarga el repositorio o sus archivos.
2. Abre `index.html` con un navegador moderno.
3. Para probar las funciones de instalación web y almacenamiento seguro, utiliza la versión publicada mediante HTTPS.

## Probar los registros de fuerza

La primera apertura incluye una sesión de demostración marcada como **EJEMPLO**, con estos registros de press banca: 60 kg × 6, 60 kg × 6 y 60 kg × 5.

1. Abre **Entrenar** o inicia un día desde **Rutinas**.
2. En un ejercicio con historial, consulta las series de la última sesión.
3. Pulsa **Copiar última sesión** para tomar esos valores como referencia.
4. Ajusta los pesos y repeticiones, guarda el entrenamiento y vuelve a iniciar el ejercicio.

Las sesiones de demostración se conservan como referencia, pero no cuentan para los objetivos ni para las estadísticas de actividad real.

### Niveles motivacionales

La aplicación estima la repetición máxima (e1RM) con la fórmula de Epley: `peso × (1 + repeticiones / 30)`, para series de hasta 10 repeticiones. La configuración de demostración de press banca utiliza los límites 40, 90, 105, 120 y 130 kg de e1RM. Así, 60 kg × 6 produce una estimación de 72 kg (nivel Normal), y 110 kg × 6 produce 132 kg (nivel Dios).

Los niveles son una mecánica lúdica configurable, no estándares oficiales ni una valoración médica. Cada ejercicio debe tener sus propios límites.

## Almacenamiento y privacidad

Los datos se guardan en `localStorage` del navegador. No se envían a un servidor y no se sincronizan entre distintos dispositivos o navegadores. Desde el botón de perfil puedes exportar e importar una copia JSON. Guarda esa copia en un lugar seguro y no incluyas información personal sensible.

## Publicación en GitHub Pages

1. Sube el contenido del repositorio manteniendo `index.html` en la raíz.
2. En GitHub, abre **Settings → Pages**.
3. En **Build and deployment**, selecciona **Deploy from a branch**.
4. Elige la rama `main` y la carpeta `/(root)`.
5. Guarda los cambios y abre la dirección que GitHub Pages muestre.

La web de este proyecto se publica en: https://alvarogarciacano1.github.io/Fitday/
