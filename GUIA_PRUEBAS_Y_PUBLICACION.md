# FitDay — Guía de pruebas y publicación

## FASE 4 · Diseño y recursos gráficos

Se ha creado una propuesta visual original para FitDay con una identidad deportiva en verde oscuro y verde lima.

Recursos incluidos en `assets/`:

- `fitday-logo.svg`: logotipo vectorial horizontal.
- `fitday-symbol.svg`: símbolo de la marca.
- `favicon.svg`: icono para la pestaña del navegador.
- `gym-hero.webp`: imagen de ambiente deportivo para el encabezado.
- `fitday-brand-board.png`: tablero visual de referencia generado con IA, con logo, icono, pantallas de ejemplo, iconos, niveles y paleta de color.

Paleta: verde oscuro `#152B2A`, verde lima `#B7F36B`, blanco verdoso `#F4F7F2` y texto gris verdoso `#94A3B8`.

## FASE 5 · Generación y comprobación

FitDay se ha creado en HTML, CSS y JavaScript. No usa librerías externas ni servicios de pago.

### Lista de pruebas manuales

Marca cada casilla después de comprobar la función en tu navegador:

- [ ] Abrir `index.html` y comprobar que aparece Inicio.
- [ ] Entrar en Rutinas y abrir una rutina.
- [ ] Crear una rutina nueva con al menos dos días.
- [ ] Añadir un ejercicio a uno de esos días.
- [ ] Iniciar ese día y comprobar que aparecen los ejercicios.
- [ ] En Press banca, comprobar que aparece el registro de ejemplo (60 kg, 6/6/5 repeticiones).
- [ ] Pulsar “Copiar última sesión” y verificar que rellena las series.
- [ ] Añadir una serie, cambiar sus datos y guardar el entrenamiento.
- [ ] Volver a iniciar ese ejercicio y comprobar que muestra el nuevo registro como última sesión.
- [ ] Abrir “Ajustar rangos” y guardar cinco límites ordenados.
- [ ] Cambiar los objetivos semanales y verificar que cambia el porcentaje.
- [ ] Iniciar, pausar y reiniciar el temporizador.
- [ ] Eliminar una sesión de prueba y confirmar que desaparece del historial.
- [ ] Recargar la página y comprobar que los datos siguen guardados.
- [ ] Reducir el ancho del navegador o abrir la web en un móvil y comprobar que el menú se adapta.

### Ejemplo de comprobación de rangos

El rango se calcula sobre la mejor serie de cada ejercicio mediante e1RM estimado:

`e1RM = peso × (1 + repeticiones / 30)`

Con los límites iniciales de ejemplo para Press banca:

- 60 kg × 6 = 72 kg e1RM → Normal.
- 110 kg × 6 = 132 kg e1RM → Dios.

Estos niveles son orientativos, configurables y no oficiales. Para otros ejercicios debes configurar límites propios antes de asignarles un rango.

## FASE 6 · Publicación gratuita en GitHub Pages

GitHub Pages ofrece alojamiento de páginas estáticas en repositorios públicos con el plan GitHub Free. La documentación oficial: <https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site>.

1. Entra en <https://github.com> e inicia sesión o crea una cuenta gratuita.
2. Pulsa **New repository**.
3. Pon como nombre `fitday` y selecciona **Public**.
4. Crea el repositorio.
5. Dentro del repositorio, pulsa **Add file → Upload files**.
6. Descomprime `FitDay.zip` en tu ordenador y sube el contenido de la carpeta FitDay (no subas la carpeta ZIP dentro del repositorio).
7. Comprueba que `index.html` aparece directamente en la raíz, junto a `assets`, `css` y `js`.
8. Pulsa **Commit changes**.
9. Abre **Settings → Pages**.
10. En **Build and deployment**, elige **Deploy from a branch**.
11. Selecciona la rama `main` y la carpeta `/(root)`.
12. Pulsa **Save**.
13. Espera a que termine el despliegue. En esa misma sección aparecerá el enlace público de la web.
14. Abre el enlace y prueba la aplicación. La dirección suele tener la forma `https://TU-USUARIO.github.io/fitday/` (sustituye `TU-USUARIO` por tu nombre de GitHub).

El repositorio y la web serán públicos. No subas contraseñas, datos personales ni información privada. Los datos de entrenamiento se guardan localmente en el navegador, no en GitHub.

## FASE 7 · Comprobación antes de entregar

- [ ] El enlace de GitHub Pages abre la aplicación (no solo el repositorio).
- [ ] La aplicación funciona en ordenador.
- [ ] La aplicación funciona en móvil.
- [ ] Se puede crear una rutina, añadir días y ejercicios.
- [ ] Se puede registrar una sesión y varias series por ejercicio.
- [ ] Se muestra el registro anterior y se puede copiar.
- [ ] El historial, los objetivos y el temporizador funcionan.
- [ ] Se puede exportar e importar una copia de seguridad JSON desde el perfil.
- [ ] Los cambios siguen ahí al recargar el mismo navegador.
- [ ] El ZIP incluye `index.html`, CSS, JavaScript e imágenes.

## Limitaciones conocidas de esta versión

- Los datos se guardan en el navegador del dispositivo y no se sincronizan entre dispositivos.
- No incluye cuentas de usuario, conexión con relojes deportivos ni sincronización en la nube.
- Las calorías no se calculan porque no se dispone de mediciones reales.
- Los rangos de fuerza son niveles gamificados y configurables, no estándares oficiales.
