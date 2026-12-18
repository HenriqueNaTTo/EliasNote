import { setup as ptSetup } from "../pt/setup";

export const setup: Record<keyof typeof ptSetup, string> = {
  "setup.topbar.title": "Instalador de EliasNote",
  "setup.topbar.themeToLight": "Usar tema claro",
  "setup.topbar.themeToDark": "Usar tema oscuro",
  "setup.topbar.closeAria": "Cerrar instalador",
  "setup.topbar.closeTitle": "Cerrar",
  "setup.topbar.language": "Idioma",

  "setup.sidebar.subtitle": "Instalador",
  "setup.sidebar.navLabel": "Pasos del instalador",
  "setup.localNote.title": "Instalación local",
  "setup.localNote.description":
    "Tus tableros y archivos adjuntos se quedan en este equipo. Nada se envía a servidores.",

  "setup.steps.welcome": "Bienvenido",
  "setup.steps.options": "Opciones",
  "setup.steps.installation": "Instalación",
  "setup.steps.done": "Completado",
  "setup.steps.remove": "Quitar",

  "setup.error.unexpected": "Error inesperado durante la instalación.",
  "setup.error.eyebrow": "Algo salió mal",
  "setup.error.title": "No se pudo completar",
  "setup.error.description":
    "No se cambió nada más allá de lo necesario. Revisa el mensaje de abajo.",
  "setup.error.fallback": "Error inesperado.",

  "setup.loading.preparing": "Preparando el asistente…",

  "setup.progress.installStart": "Iniciando la instalación",
  "setup.progress.installDone": "Instalación completada",
  "setup.progress.uninstallStart": "Iniciando la eliminación",
  "setup.progress.uninstallDone": "Eliminación completada",
  "setup.progress.installTitle": "Instalando EliasNote",
  "setup.progress.uninstallTitle": "Eliminando EliasNote",
  "setup.progress.installDescription":
    "Copiando la aplicación, creando accesos directos y registrando en Windows.",
  "setup.progress.uninstallDescription":
    "Eliminando archivos, accesos directos y el registro del programa.",
  "setup.progress.eyebrowDone": "Completado",
  "setup.progress.eyebrowRunning": "En curso",
  "setup.progress.stagesFinished": "Etapas finalizadas",
  "setup.progress.dontClose": "No cierres esta ventana durante el proceso",
  "setup.progress.ariaLabel": "Progreso",

  "setup.footer.reading": "Leyendo la instalación actual",
  "setup.footer.cancel": "Cancelar",
  "setup.footer.removing": "Eliminando",
  "setup.footer.installing": "Instalando",
  "setup.footer.uninstallerRemoved": "El desinstalador también se quita de la carpeta",
  "setup.footer.shortcutsCreated": "Accesos directos creados según las opciones elegidas",
  "setup.footer.close": "Cerrar",
  "setup.footer.uninstallWarning": "Esta acción quita el programa de este usuario de Windows.",
  "setup.footer.removeApp": "Quitar EliasNote",
  "setup.footer.errorHint": "Puedes volver e intentarlo de nuevo.",
  "setup.footer.back": "Volver",
  "setup.footer.noAdmin": "La instalación no requiere privilegios de administrador.",
  "setup.footer.installApp": "Instalar EliasNote",
  "setup.footer.welcomeHint": "Al continuar, eliges dónde instalar.",
  "setup.footer.continue": "Continuar",

  "setup.welcome.eyebrowUpdate": "Actualización",
  "setup.welcome.eyebrowInstall": "Instalación",
  "setup.welcome.titleUpdate": "Actualizar EliasNote",
  "setup.welcome.titleInstall": "Instalar EliasNote",
  "setup.welcome.description":
    "Lienzo infinito para notas, tableros, tareas y dibujos — 100 % sin conexión.",
  "setup.welcome.versionReady": "Versión {version} lista para instalar",
  "setup.welcome.currentInstall": "Instalación actual: {version} en {location}",
  "setup.welcome.noPrevious":
    "No se encontró ninguna instalación anterior para este usuario de Windows.",
  "setup.welcome.payloadNote":
    "Se copiarán {size} a la carpeta elegida en el siguiente paso.",
  "setup.welcome.badgeUpdate": "Actualización",
  "setup.welcome.badgeNew": "Nuevo",
  "setup.welcome.featureNotesTitle": "Notas y tableros",
  "setup.welcome.featureNotesDescription":
    "Markdown, tareas, listas de verificación, columnas y tableros anidados en el mismo lienzo.",
  "setup.welcome.featureLocalTitle": "Local-first",
  "setup.welcome.featureLocalDescription":
    "Tableros en SQLite en tu equipo, con exportación a JSON y Markdown.",
  "setup.welcome.featureCompleteTitle": "Completo",
  "setup.welcome.featureCompleteDescription":
    "Dibujo nativo de Excalidraw, importación de bóvedas de Obsidian y exportación a PDF.",
  "setup.welcome.featureUpdateTitle": "Fácil de actualizar",
  "setup.welcome.featureUpdateDescription":
    "Vuelve a ejecutar este instalador cuando quieras; tus datos siguen donde están.",
  "setup.welcome.localOnlyNote":
    "La instalación se ejecuta solo para tu usuario: no pide administrador, cuenta ni datos personales.",
  "setup.welcome.dataNoteBefore": "Tus tableros están en ",
  "setup.welcome.dataNoteAfter": " y siguen intactos al desinstalar.",

  "setup.options.eyebrow": "Opciones",
  "setup.options.title": "Dónde instalar",
  "setup.options.description":
    "La carpeta del programa y los accesos directos creados en Windows.",
  "setup.options.folderLabel": "Carpeta del programa",
  "setup.options.folderHint": "sin necesidad de administrador",
  "setup.options.chooseFolder": "Elegir carpeta",
  "setup.options.desktopShortcutLabel": "Crear acceso directo en el escritorio",
  "setup.options.desktopShortcutDescription": "Un icono de EliasNote en el escritorio.",
  "setup.options.startMenuShortcutLabel": "Crear acceso directo en el Menú Inicio",
  "setup.options.startMenuShortcutDescription":
    "La app aparece en Inicio → Programas → EliasNote.",
  "setup.options.launchAfterLabel": "Abrir EliasNote al finalizar",
  "setup.options.launchAfterDescription":
    "Abre la app en cuanto termine la instalación.",
  "setup.options.uninstallerNote":
    "El desinstalador queda en la misma carpeta y aparece en Configuración → Aplicaciones.",

  "setup.done.eyebrow": "Completado",
  "setup.done.titleUninstalled": "EliasNote eliminado",
  "setup.done.titleInstalled": "Todo listo",
  "setup.done.descriptionUninstalled":
    "Los archivos del programa se eliminaron de este equipo.",
  "setup.done.descriptionInstalled": "EliasNote está instalado y listo para abrir.",
  "setup.done.headingUninstalled": "Eliminación completada",
  "setup.done.headingInstalled": "EliasNote {version} instalado",
  "setup.done.dataKept": "Tus tableros y adjuntos siguen en {path}.",
  "setup.done.dataLocation":
    "Tus tableros están en {path} y la app se abre sin internet.",
  "setup.done.launch": "Abrir EliasNote",
  "setup.done.reveal": "Abrir carpeta",

  "setup.uninstall.eyebrow": "Eliminación",
  "setup.uninstall.title": "Quitar EliasNote",
  "setup.uninstall.description":
    "Los archivos del programa y los accesos directos se borrarán de este usuario.",
  "setup.uninstall.installedVersion": "Versión instalada: {version}",
  "setup.uninstall.installFound": "Instalación encontrada",
  "setup.uninstall.removeDataLabel":
    "Quitar también tableros, adjuntos y configuración",
  "setup.uninstall.removeDataDescription":
    "Borra {path} y no se puede deshacer. Déjalo desactivado para reinstalar más tarde con tus datos.",
  "setup.uninstall.removeDataWarning":
    "Atención: tus tableros y adjuntos se borrarán junto con el programa.",
  "setup.uninstall.keepDataNote":
    "Tus tableros y adjuntos se conservarán en el disco.",

  "setup.stages.install.prepare": "Preparando la carpeta de instalación",
  "setup.stages.install.files": "Copiando la aplicación y el desinstalador",
  "setup.stages.install.shortcuts": "Creando accesos directos",
  "setup.stages.install.registry": "Registrando en Windows",
  "setup.stages.install.finish": "Finalizando",
  "setup.stages.uninstall.shortcuts": "Quitando accesos directos",
  "setup.stages.uninstall.registry": "Limpiando el registro de Windows",
  "setup.stages.uninstall.files": "Quitando los archivos del programa",
  "setup.stages.uninstall.data": "Borrando tableros y adjuntos",
  "setup.stages.uninstall.finish": "Finalizando",
  "setup.stages.waiting": "Esperando para empezar",

  "setup.api.chooseFolderTitle": "Elige la carpeta de EliasNote",
};
