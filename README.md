# Twili Portfolio (v2)

Portafolio personal de **Joel Josafat Hernández Saucedo** en HTML, CSS y JavaScript puro (sin bundler ni dependencias), inspirado en [**Twili**](https://github.com/JoelJohs/twili) (entorno de escritorio propio para Arch Linux / Hyprland).

> La versión anterior (`JojoOS v1`) está respaldada en la rama `legacy`.

## Qué incluye
- **Chasis perimetral de 6px + tríptico superior** (`lNotch`, `cNotch`, `rNotch`) con Liquid Glass selectivo.
- **5 Workspaces extensibles** (`1..5` o clic en las píldoras):
  1. `Perfil`: Zen Browser (perfil estilo social + trayectoria), `nvim stack.ts` (Liquid Glass) y resumen rápido con CV y links.
  2. `Proyectos`: notas tipo Obsidian + lista `WIP` en Neovim y ventanas flotantes (`<dialog>` nativo).
  3. `Biblioteca & Certs`: libros dev en Foliate y certificaciones en Dolphin.
  4. `Lutris & Logros`: juego The Devs (simulador de vida) y sistema de logros en `localStorage`.
  5. `Twili Desktop`: vista limpia del wallpaper con widgets Linux.
- **Motor de temas Matugen + Wallpapers**: 6 fondos `.webp` con paletas propias + `Clásico Oscuro`, `Clásico Claro` y `Sistema`.
- **Launcher rápido (`Ctrl+K`)** con filtrado por teclado.

## Uso local y verificación
Puedes abrir `index.html` directo en el navegador o servirlo en local:

```bash
python3 -m http.server 8080
```

Verificar datos, assets y lógica antes de hacer push:

```bash
node test.mjs
```

## Cómo actualizar contenido
- **Bio, experiencia, stack, proyectos, libros, certificaciones y wallpapers:** `js/data.js`
- **Publicaciones (pestaña Posts):** agrega un bloque a `Twili.POSTS` en `js/data.js`, con sus fotos en `assets/posts/`.
- **Actividad de GitHub:** `js/github.js` se genera solo cada lunes con GitHub Actions. A mano: `node scripts/update-github.mjs`.
- **Paletas Matugen:** `css/themes.css`
- **Assets:** `assets/docs/` (CV), `assets/img/` (avatar), `assets/wallpapers/` (`.webp`, con miniatura de 400px de alto en `thumbs/`), `assets/fonts/`
