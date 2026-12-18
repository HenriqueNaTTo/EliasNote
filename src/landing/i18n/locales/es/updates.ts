import type { UpdatesContent } from "@/landing/i18n/types";

export const esUpdates: UpdatesContent = {
  header: {
    eyebrow: "Actualizaciones",
    title: "Todo lo que cambió, versión por versión.",
    description:
      "El historial público de EliasNote: cada función, corrección e hito de infraestructura que llegó a las versiones, desde la primera beta hasta el dibujo nativo y las notas con edición en vivo.",
  },
  current: "Versión actual",
  allReleases: "Ver todas en GitHub",
  releaseLink: "Abrir versión",
  changesLabel: "Qué cambió",
  kindLabels: {
    initial: "Beta inicial",
    feature: "Novedades",
    fix: "Corrección",
    infra: "Infraestructura",
  },
  releases: {
    "0.15.5": {
      title: "Guías inteligentes de alineación y selección múltiple de conectores",
      summary:
        "Alinea elementos como en Figma y Photoshop con guías inteligentes al arrastrar y redimensionar, y selecciona varios conectores para editarlos o eliminarlos en lote.",
      changes: [
        "Las guías inteligentes de alineación ajustan bordes y centros de elementos y paneles cercanos durante el arrastre, con líneas-guía visibles",
        "Redimensionar también ajusta a los bordes de los elementos vecinos; mantén Ctrl/Cmd para desactivar temporalmente",
        "Nueva opción Guías inteligentes de alineación en Configuración → Canvas",
        "Selección múltiple de conectores con Shift/Ctrl/Cmd+clic o recuadro de selección, con contador en el canvas",
        "El inspector edita forma, color, trazo discontinuo y flechas de varios conectores a la vez y los elimina todos en una acción (o con el atajo Delete)",
      ],
    },
    "0.15.0": {
      title: "Interfaz en 4 idiomas: portugués, inglés, español y chino",
      summary:
        "EliasNote incorpora la traducción completa de la interfaz a portugués (Brasil), inglés, español y chino, con cambio inmediato en Configuración → General.",
      changes: [
        "Diccionarios de mensajes en los 4 idiomas (pt-BR, en, es, zh) con formato, fechas y tiempos relativos en el idioma activo",
        "Selector de idioma en Configuración → General, guardado en los ajustes y aplicado al instante en todos los paneles, diálogos y menús",
        "Asistente de instalación traducido a los 4 idiomas, con selector de idioma en el encabezado",
        "Contenido predeterminado (títulos, plantillas, paletas y tablero de bienvenida) creado en el idioma activo, con sitio y documentación actualizados",
      ],
    },
    "0.14.1": {
      title: "Landing rediseñada: hero centrado y vitrinas alternadas",
      summary:
        "La página principal adopta el diseño de los mejores sitios del segmento: hero centrado con una vista amplia de la app, vitrinas en filas alternadas y un bento local-first.",
      changes: [
        "Hero centrado con una vista amplia de la app: ventana con barra lateral, pestañas y un lienzo legible con notas, escena Excalidraw, paleta, checklist, tablero y tarea",
        "Chips de Windows, Linux y macOS justo debajo de los botones del hero",
        "Vitrinas de dibujo, organización y plantillas en filas alternadas: texto y selector vertical de escenas a un lado, el marco de la app al otro",
        "Nuevo bento local-first reúne los pilares, la caja de herramientas y la integración con Obsidian en una sola cuadrícula",
        "Estilo visual preservado: mismos colores, bordes rectos, lienzo punteado y animaciones",
      ],
    },
    "0.14.0": {
      title: "Tablas en el canvas y auto-layout de diagramas",
      summary:
        "EliasNote incorpora un elemento de tabla editable y organiza automáticamente los diagramas conectados en árbol o mapa mental.",
      changes: [
        "Nuevo elemento Tabla (atajo B) con columnas y filas editables en línea, añadir y quitar filas y columnas, copia en TSV y exportación a Markdown",
        "El inspector de tabla renombra y quita columnas, añade filas, limpia celdas y muestra el recuento",
        "Auto-layout desde el menú contextual o el inspector organiza los elementos seleccionados en árbol o mapa mental usando los conectores, con un solo paso de deshacer",
        "Tabla incluida en la plantilla GDD, la búsqueda global filtra tablas y el tablero exportado conserva la tabla en Markdown",
      ],
    },
    "0.13.0": {
      title: "Panel de tareas en línea de tiempo horizontal",
      summary:
        "El panel de tareas ahora muestra tarjetas lado a lado, ordenadas de la fecha más próxima a la más lejana.",
      changes: [
        "Tarjetas verticales en una línea de tiempo horizontal con desplazamiento lateral; la rueda del ratón también desplaza la fila",
        "Tareas ordenadas por fecha, de la más próxima a la más lejana, con las que no tienen fecha al final",
        "Cada tarjeta muestra fecha, prioridad y ruta del tablero, y permite completarla o abrirla en el canvas",
      ],
    },
    "0.12.0": {
      title: "Paletas de color en el lienzo",
      summary:
        "EliasNote incorpora una tarjeta de paleta editable para guardar colores, nombres y códigos hexadecimales directamente en el tablero.",
      changes: [
        "Nuevo elemento Paleta con muestras de hexadecimal y nombre editables, selector de color y copia de cada tono con un clic",
        "El inspector edita hexadecimal, nombre y color, añade colores sugeridos y quita tonos; hasta 24 colores por paleta",
        "El atajo P y la herramienta de la barra crean paletas; Copiar paleta copia todos los hexadecimales y el Markdown exportado incluye los colores",
        "Plantilla Moodboard actualizada con una tarjeta de paleta editable y la búsqueda global filtra paletas",
      ],
    },
    "0.11.0": {
      title: "Landing page con lienzo interactivo y flujos creativos",
      summary:
        "La página de inicio del sitio estrenó un tablero interactivo con tarjetas arrastrables, un carrusel de flujos creativos para desarrollo de juegos y nuevas ilustraciones vectoriales.",
      changes: [
        "Nuevo tablero interactivo: arrastra las tarjetas entre Moodboard y Guion & GDD y mira cómo las conexiones lo siguen en tiempo real",
        "Sección «Hecho para el trabajo creativo» con un carrusel de seis flujos para desarrollo de juegos y vistas ilustradas",
        "Ilustraciones vectoriales propias en el tablero y en la vista previa de la app, sin imágenes externas ni peticiones",
        "Vista previa de la app actualizada con moodboard ilustrado y atajos de teclado para mover las tarjetas del tablero",
      ],
    },
    "0.10.1": {
      title: "Corrección al insertar texto en el dibujo",
      summary:
        "El clic con la herramienta Texto ahora abre y mantiene el foco en el campo de texto, incluso con el foco predeterminado del navegador.",
      changes: [
        "Corrige el campo de texto que se cerraba de inmediato al hacer clic en el tablero con la herramienta Texto",
        "Mantiene el foco en el campo recién creado (o editado con doble clic) y devuelve el foco al tablero al confirmar con Enter o cancelar con Esc",
      ],
    },
    "0.10.0": {
      title: "Dibujo nativo con redimensionado, imágenes y capas",
      summary:
        "El tablero de dibujo incorpora tiradores de redimensionado, imágenes pegadas del portapapeles, tamaño de texto ajustable, capas y correcciones de edición.",
      changes: [
        "Redimensiona formas, textos, trazos y grupos con tiradores (Shift mantiene la proporción) y líneas/flechas por los extremos",
        "Pega imágenes del portapapeles (Ctrl/Cmd+V), insértalas con el botón o arrastra y suelta archivos; quedan incrustadas y salen en la exportación",
        "Tamaño de texto ajustable, opacidad, caja de selección, copiar/cortar/pegar y atajos de capas (] y [)",
        "Correcciones: escribir ya no cambia de herramienta, Esc cancela el texto/limpia la selección y cada edición de texto es un único paso del historial",
      ],
    },
    "0.9.3": {
      title: "Paquetes Linux republicados",
      summary: "Recompilación de los instaladores de la v0.9.2 tras un fallo de infraestructura en el build Linux.",
      changes: [
        "AppImage, .deb y .rpm republicados desde la v0.9.3 con el mismo código de la v0.9.2",
        "Windows y macOS mantienen el comportamiento de la v0.9.2",
      ],
    },
    "0.9.2": {
      title: "Panel con contención total y cabecera con blur",
      summary: "El panel mueve solo los elementos totalmente dentro y la cabecera del tablero ahora tiene fondo desenfocado.",
      changes: [
        "El panel mueve solo los elementos que están completamente dentro de sus límites",
        "Cabecera del tablero con fondo translúcido, borde y blur detrás del texto",
      ],
    },
    "0.9.1": {
      title: "Panel de fondo independiente",
      summary: "El panel ahora es solo un fondo de color, siempre detrás, y mueve los elementos que están encima.",
      changes: [
        "Panel sin hijos, siempre renderizado detrás de los elementos",
        "Arrastrar, usar las flechas o el inspector mueve el panel junto con los elementos encima",
        "Los paneles existentes migran automáticamente y los elementos mantienen su posición",
      ],
    },
    "0.9.0": {
      title: "Actualización automática, paneles y ortografía",
      summary: "La app descarga el instalador, las notas corrigen ortografía y los elementos pueden estar en paneles de color.",
      changes: [
        "El botón Actualizar descarga el instalador de la plataforma y lo abre automáticamente",
        "Paneles de color con fondo personalizado, contraste automático y creación desde la barra del canvas",
        "Corrección ortográfica nativa con clic derecho en las notas, además del color del texto",
        "Ajustes en el dibujo nativo: trazo continuo, texto y colores de fondo",
      ],
    },
    "0.8.0": {
      title: "Color del texto en notas y ajustes de dibujo",
      summary: "Correcciones del dibujo nativo y color para el contenido de las notas.",
      changes: [
        "Color del texto en las notas, con selector en la barra de formato, edición en vivo y exportación",
        "Color de fondo y paleta libre en el dibujo nativo, conservados en la vista previa y en los archivos exportados",
        "Correcciones en el lápiz, la inserción de texto y el historial del editor de dibujo",
      ],
    },
    "0.7.0": {
      title: "Dibujo nativo y notas con edición en vivo",
      summary: "Un motor de dibujo propio, edición de notas al estilo Obsidian y duplicación más clara.",
      changes: [
        "Editor de dibujo nativo con lápiz, formas, flechas, texto, zoom, historial y exportación PNG/SVG/PDF",
        "Notas con edición en vivo: el marcado solo aparece en la línea activa, con barra de formato inferior",
        "Duplicar selección en el canvas y dentro del dibujo nativo, con feedback y atajos",
      ],
    },
    "0.6.0": {
      title: "Notas en modal y un inspector más limpio",
      summary: "Las notas largas ahora se abren en un editor amplio, con título y Markdown en un solo lugar.",
      changes: [
        "Botón de expandir en la tarjeta de la nota, el inspector y el menú contextual",
        "Editor modal grande con título y Markdown, manteniendo autoguardado e historial",
        "Los títulos con HTML se muestran como texto limpio en el inspector y la búsqueda",
      ],
    },
    "0.5.0": {
      title: "Modo presentación",
      summary: "Presenta un tablero sin la interfaz de la app y recorre el workspace.",
      changes: [
        "Modo de solo lectura que oculta barra lateral, barra superior, inspector y controles",
        "Encuadre automático y navegación con flechas, PageUp/PageDown o botones",
        "Al salir restaura pestañas, pestaña activa y viewports; el filtro de etiquetas se conserva",
      ],
    },
    "0.4.0": {
      title: "Etiquetas editables y filtro por etiqueta",
      summary: "Organiza los elementos con etiquetas y mantén el foco en lo importante.",
      changes: [
        "Editor de etiquetas con chips, sugerencias del tablero y deduplicación",
        "Filtro por etiqueta en el canvas que mantiene las columnas de contexto",
        "Conectores, minimapa y selección respetan el filtro activo",
      ],
    },
    "0.3.0": {
      title: "Panel global de tareas",
      summary: "Fechas límite y prioridades de todos los tableros en una sola vista.",
      changes: [
        "Tareas de todos los workspaces con la ruta del tablero",
        "Grupos de atrasadas, hoy, próximos 7 días, después y sin fecha",
        "Completar y abrir en el canvas; atajo Ctrl/Cmd+Shift+P",
      ],
    },
    "0.2.6": {
      title: "Flechas centradas y pan sobre elementos",
      summary: "Conectores más precisos y una navegación de canvas más fluida.",
      changes: [
        "Las flechas conectadas apuntan al centro de los elementos",
        "Pan con espacio o botón central incluso sobre un elemento",
        "Tolerancia de 12 px al soltar un conector en el destino",
      ],
    },
    "0.2.5": {
      title: "Publicaciones más resistentes",
      summary: "El flujo de publicación ahora respeta el límite de la API de GitHub.",
      changes: [
        "Seguimiento del workflow con control de solicitudes",
        "Correcciones en el proceso de publicación y adjuntos",
        "Sin cambios en el formato de los datos",
      ],
    },
    "0.2.4": {
      title: "Texto libre con formato",
      summary: "Escribe directamente en el canvas con control tipográfico.",
      changes: [
        "Negrita, cursiva, subrayado, tachado y colores",
        "Tamaño, familia tipográfica y alineación por elemento",
        "Barra flotante, inspector y atajos de formato",
      ],
    },
    "0.2.3": {
      title: "Publicar con un comando",
      summary: "Comprobaciones, versión, etiqueta, push y sitio en un solo flujo.",
      changes: [
        "Script único de publicación con typecheck, pruebas y builds",
        "Sincronización de versión en manifiestos y Cargo.lock",
        "Seguimiento del workflow hasta los instaladores",
      ],
    },
    "0.2.2": {
      title: "Código, plantillas de juego y publicación",
      summary: "Más herramientas para game devs y una rutina de publicación.",
      changes: [
        "Nodo de código con resaltado para GDScript, C#, shaders, JSON y más",
        "Plantillas GDD, diseño de niveles, sistemas y sprint de juego",
        "Primera rutina de publicación y assets del proyecto",
      ],
    },
    "0.2.1": {
      title: "Inspector flexible y actualizaciones",
      summary: "Más espacio para editar y aviso cuando hay una nueva versión.",
      changes: [
        "Inspector redimensionable con ancho guardado",
        "Comprobación de la última versión en GitHub",
        "Botón Actualizar en la barra superior cuando hay una versión nueva",
      ],
    },
    "0.2.0": {
      title: "Primera beta pública",
      summary: "El canvas local-first y offline con Excalidraw nativo llega al público.",
      changes: [
        "Canvas infinito, tableros anidados y Excalidraw editable",
        "Notas, tareas, checklists, columnas, conectores, búsqueda y referencias",
        "Autoguardado en SQLite/IndexedDB, copias de seguridad e importación de Obsidian",
      ],
    },
  },
};
