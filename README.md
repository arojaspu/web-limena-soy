# Limeña Soy · Escuela de Danza

Sistema estático de matrícula e inscripciones para la academia de marinera limeña Limeña Soy.

## Desarrollo local

Sirve la carpeta raíz con un servidor HTTP estático para que el navegador pueda cargar los archivos JSON. Por ejemplo:

```sh
python3 -m http.server 8000
```

Abre `http://localhost:8000/`. No hay dependencias ni paso de compilación.

## Datos editables

- `config/site.json`: textos, navegación y contacto.
- `config/eventos.json`: eventos y comunicados.
- `config/horarios.json`: disponibilidad de clases particulares.

Los slots actuales son datos de demostración, no horarios reales. Añade imágenes sólo con autorización de la academia.

Añade `?admin=1` a la URL para alternar estados de horarios en ese navegador. Los cambios se guardan en `localStorage`; «Restablecer horarios» vuelve a la configuración JSON.

## Publicación

Demo pública: https://arojaspu.github.io/web-limena-soy/

La rama `main` se publica desde la raíz del repositorio en GitHub Pages. La página usa rutas relativas y no requiere build.
