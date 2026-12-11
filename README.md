# FitDay — Entrena. Registra. Progresa.

FitDay es una aplicación web en español para planificar rutinas de fuerza, registrar los pesos y las repeticiones de cada serie y consultar la evolución de los entrenamientos. Está construida con HTML, CSS y JavaScript, sin frameworks ni servicios de pago.

## Apartados y funciones

- **Inicio:** resumen semanal de sesiones, minutos, ejercicios registrados y volumen de entrenamiento.
- **Rutinas:** creación, duplicación y edición de rutinas; días personalizables; añadir, configurar, ordenar y eliminar ejercicios.
- **Programación de ejercicios:** número de series, rango objetivo de repeticiones y descanso en segundos para cada ejercicio de cada día.
- **Entrenar:** registro de kilos y repeticiones serie por serie; consulta y copia del último entrenamiento; notas por ejercicio y por sesión.
- **Objetivos:** metas semanales de minutos y entrenamientos con indicadores del progreso.
- **Mi progreso:** historial, detalle de series, niveles motivacionales y gráfica de evolución del peso por ejercicio.
- **Temporizador:** cuenta atrás con tiempos predefinidos y duración personalizada; los descansos programados en las rutinas permiten abrir directamente el temporizador.
- **Perfil y copias de seguridad:** editar el nombre, exportar e importar los datos en JSON.
- **Diseño adaptable:** navegación para móviles, tablets y ordenadores.

## Archivos

Todos los archivos necesarios están en la raíz:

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

La página principal es `index.html`. Esta carga `styles.css` y `app.js`. No hace falta instalar ni compilar nada.

## Cómo usar las rutinas

1. Abre **Rutinas** y crea una rutina con los días que quieras.
2. En cada día, añade un ejercicio y establece sus series, rango de repeticiones y descanso.
3. Usa **Ajustar** para cambiar la programación de un ejercicio.
4. Duplica días o rutinas para reutilizar una estructura y cambia el orden de los ejercicios con las flechas.
5. Pulsa **Empezar este entrenamiento** para iniciar la sesión con el número de series programado.

## Registro y progresión

FitDay muestra el último registro disponible de cada ejercicio con el peso y las repeticiones de todas sus series. Puedes copiarlo como punto de partida y modificarlo antes de guardar. Las notas también se conservan en el historial.

La aplicación estima la repetición máxima (e1RM) con la fórmula de Epley: `peso × (1 + repeticiones / 30)`, para series de hasta 10 repeticiones. Los niveles Novato, Normal, Fuerte, Élite, Supremo y Dios son una mecánica de motivación configurable por ejercicio, no estándares oficiales ni una valoración médica.

## Datos y privacidad

Las rutinas, objetivos, configuración y sesiones se guardan en `localStorage` del navegador. No se envían a un servidor ni se sincronizan entre dispositivos. Utiliza la exportación JSON del perfil para guardar una copia de seguridad antes de cambiar de navegador o dispositivo.

## Publicación en GitHub Pages

1. Mantén `index.html` en la raíz del repositorio.
2. Abre **Settings → Pages**.
3. En **Build and deployment**, elige **Deploy from a branch**.
4. Selecciona la rama `main` y la carpeta `/(root)`.
5. Guarda los cambios y abre el enlace que GitHub Pages muestra.

Aplicación publicada: https://alvarogarciacano1.github.io/Fitday/
