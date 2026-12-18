import { setup as ptSetup } from "../pt/setup";

export const setup: Record<keyof typeof ptSetup, string> = {
  "setup.topbar.title": "EliasNote Setup",
  "setup.topbar.themeToLight": "Use light theme",
  "setup.topbar.themeToDark": "Use dark theme",
  "setup.topbar.closeAria": "Close installer",
  "setup.topbar.closeTitle": "Close",
  "setup.topbar.language": "Language",

  "setup.sidebar.subtitle": "Installer",
  "setup.sidebar.navLabel": "Installer steps",
  "setup.localNote.title": "Local installation",
  "setup.localNote.description":
    "Your boards and attachments stay on this computer. Nothing is sent to servers.",

  "setup.steps.welcome": "Welcome",
  "setup.steps.options": "Options",
  "setup.steps.installation": "Installation",
  "setup.steps.done": "Done",
  "setup.steps.remove": "Remove",

  "setup.error.unexpected": "Unexpected failure during installation.",
  "setup.error.eyebrow": "Something went wrong",
  "setup.error.title": "Couldn't finish",
  "setup.error.description":
    "Nothing was changed beyond what was necessary. Check the message below.",
  "setup.error.fallback": "Unexpected failure.",

  "setup.loading.preparing": "Preparing the wizard…",

  "setup.progress.installStart": "Starting installation",
  "setup.progress.installDone": "Installation complete",
  "setup.progress.uninstallStart": "Starting removal",
  "setup.progress.uninstallDone": "Removal complete",
  "setup.progress.installTitle": "Installing EliasNote",
  "setup.progress.uninstallTitle": "Removing EliasNote",
  "setup.progress.installDescription":
    "Copying the app, creating shortcuts, and registering it in Windows.",
  "setup.progress.uninstallDescription":
    "Removing files, shortcuts, and the program registry entry.",
  "setup.progress.eyebrowDone": "Done",
  "setup.progress.eyebrowRunning": "In progress",
  "setup.progress.stagesFinished": "Stages completed",
  "setup.progress.dontClose": "Don't close this window during the process",
  "setup.progress.ariaLabel": "Progress",

  "setup.footer.reading": "Reading current installation",
  "setup.footer.cancel": "Cancel",
  "setup.footer.removing": "Removing",
  "setup.footer.installing": "Installing",
  "setup.footer.uninstallerRemoved": "The uninstaller is also removed from the folder",
  "setup.footer.shortcutsCreated": "Shortcuts created according to the selected options",
  "setup.footer.close": "Close",
  "setup.footer.uninstallWarning": "This action removes the program for this Windows user.",
  "setup.footer.removeApp": "Remove EliasNote",
  "setup.footer.errorHint": "You can go back and try again.",
  "setup.footer.back": "Back",
  "setup.footer.noAdmin": "Installation doesn't require administrator privileges.",
  "setup.footer.installApp": "Install EliasNote",
  "setup.footer.welcomeHint": "When you continue, you choose where to install.",
  "setup.footer.continue": "Continue",

  "setup.welcome.eyebrowUpdate": "Update",
  "setup.welcome.eyebrowInstall": "Installation",
  "setup.welcome.titleUpdate": "Update EliasNote",
  "setup.welcome.titleInstall": "Install EliasNote",
  "setup.welcome.description":
    "Infinite canvas for notes, boards, tasks, and drawings — 100% offline.",
  "setup.welcome.versionReady": "Version {version} ready to install",
  "setup.welcome.currentInstall": "Current installation: {version} at {location}",
  "setup.welcome.noPrevious": "No previous installation found for this Windows user.",
  "setup.welcome.payloadNote":
    "{size} will be copied to the folder chosen in the next step.",
  "setup.welcome.badgeUpdate": "Update",
  "setup.welcome.badgeNew": "New",
  "setup.welcome.featureNotesTitle": "Notes and boards",
  "setup.welcome.featureNotesDescription":
    "Markdown, tasks, checklists, columns, and nested boards on the same canvas.",
  "setup.welcome.featureLocalTitle": "Local-first",
  "setup.welcome.featureLocalDescription":
    "Boards in SQLite on your machine, with export to JSON and Markdown.",
  "setup.welcome.featureCompleteTitle": "Complete",
  "setup.welcome.featureCompleteDescription":
    "Native Excalidraw drawing, Obsidian vault import, and PDF export.",
  "setup.welcome.featureUpdateTitle": "Easy to update",
  "setup.welcome.featureUpdateDescription":
    "Run this installer again whenever you want; your data stays where it is.",
  "setup.welcome.localOnlyNote":
    "Installation runs only for your user: no administrator, account, or personal data required.",
  "setup.welcome.dataNoteBefore": "Your boards live in ",
  "setup.welcome.dataNoteAfter": " and remain intact after uninstalling.",

  "setup.options.eyebrow": "Options",
  "setup.options.title": "Where to install",
  "setup.options.description":
    "The program folder and the shortcuts created in Windows.",
  "setup.options.folderLabel": "Program folder",
  "setup.options.folderHint": "no administrator needed",
  "setup.options.chooseFolder": "Choose folder",
  "setup.options.desktopShortcutLabel": "Create desktop shortcut",
  "setup.options.desktopShortcutDescription": "An EliasNote icon on your desktop.",
  "setup.options.startMenuShortcutLabel": "Create Start Menu shortcut",
  "setup.options.startMenuShortcutDescription":
    "The app appears under Start → Programs → EliasNote.",
  "setup.options.launchAfterLabel": "Open EliasNote when done",
  "setup.options.launchAfterDescription":
    "Opens the app as soon as installation finishes.",
  "setup.options.uninstallerNote":
    "The uninstaller stays in the same folder and appears in Settings → Apps.",

  "setup.done.eyebrow": "Done",
  "setup.done.titleUninstalled": "EliasNote removed",
  "setup.done.titleInstalled": "All set",
  "setup.done.descriptionUninstalled":
    "The program files have been removed from this computer.",
  "setup.done.descriptionInstalled": "EliasNote is installed and ready to open.",
  "setup.done.headingUninstalled": "Removal complete",
  "setup.done.headingInstalled": "EliasNote {version} installed",
  "setup.done.dataKept": "Your boards and attachments remain at {path}.",
  "setup.done.dataLocation":
    "Your boards are stored at {path} and the app opens without internet.",
  "setup.done.launch": "Open EliasNote",
  "setup.done.reveal": "Open folder",

  "setup.uninstall.eyebrow": "Removal",
  "setup.uninstall.title": "Remove EliasNote",
  "setup.uninstall.description":
    "The program files and shortcuts will be deleted for this user.",
  "setup.uninstall.installedVersion": "Installed version: {version}",
  "setup.uninstall.installFound": "Installation found",
  "setup.uninstall.removeDataLabel":
    "Also remove boards, attachments, and settings",
  "setup.uninstall.removeDataDescription":
    "Deletes {path} and cannot be undone. Leave this off to reinstall later with your data.",
  "setup.uninstall.removeDataWarning":
    "Warning: your boards and attachments will be deleted along with the program.",
  "setup.uninstall.keepDataNote": "Your boards and attachments will be kept on disk.",

  "setup.stages.install.prepare": "Preparing the installation folder",
  "setup.stages.install.files": "Copying the app and the uninstaller",
  "setup.stages.install.shortcuts": "Creating shortcuts",
  "setup.stages.install.registry": "Registering in Windows",
  "setup.stages.install.finish": "Finishing",
  "setup.stages.uninstall.shortcuts": "Removing shortcuts",
  "setup.stages.uninstall.registry": "Cleaning the Windows registry",
  "setup.stages.uninstall.files": "Removing program files",
  "setup.stages.uninstall.data": "Deleting boards and attachments",
  "setup.stages.uninstall.finish": "Finishing",
  "setup.stages.waiting": "Waiting to start",

  "setup.api.chooseFolderTitle": "Choose the EliasNote folder",
};
