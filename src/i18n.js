export const STRINGS = {
  en: {
    "app.title": "Prompt Workbench",
    "app.tagline": "Structure LLM prompts and measure their size. Everything runs in your browser.",
    "lang.switchTo": "Switch to Spanish",
    "tab.builder": "Builder",
    "tab.compare": "Compare",
    "tab.library": "Library",

    "builder.heading": "Describe the requirement",
    "field.role": "Role",
    "field.role.ph": "e.g. a senior Android developer",
    "field.context": "Context",
    "field.context.ph": "Background the model needs",
    "field.task": "Task",
    "field.task.ph": "What should the model do?",
    "field.steps": "Steps (one per line)",
    "field.constraints": "Constraints (one per line)",
    "field.output": "Output format",
    "field.output.ph": "e.g. a unified diff",
    "btn.example": "Load example",
    "btn.clear": "Clear",

    "result.heading": "Generated prompt",
    "style.legend": "Style",
    "style.prose": "Prose",
    "style.sections": "Sections",
    "style.compact": "Compact",
    "stat.tokens": "≈ tokens",
    "stat.words": "words",
    "stat.chars": "characters",
    "btn.copy": "Copy",
    "copy.done": "Copied",
    "copy.failed": "Couldn't copy. Select the text and copy it manually.",

    "styles.heading": "Same content, three styles",
    "styles.col.style": "Style",
    "styles.col.tokens": "≈ tokens",
    "styles.col.vs": "vs. Sections",
    "styles.baseline": "baseline",
    "styles.note": "Estimates only. Fewer tokens is cheaper and faster, but test that the model still follows the prompt.",

    "save.label": "Name",
    "save.ph": "Name this prompt",
    "btn.save": "Save to library",
    "save.done": "Saved",
    "save.nameRequired": "Enter a name first.",
    "err.storage": "Browser storage is unavailable, so nothing was saved.",

    "compare.heading": "Compare two prompts",
    "compare.a": "Version A",
    "compare.b": "Version B",
    "compare.fromBuilder": "Use builder prompt as A",
    "compare.metric": "Metric",
    "compare.noBase": "Write something in version A to see the difference.",
    "compare.fewer": "B uses {n} fewer tokens ({p}% less).",
    "compare.more": "B uses {n} more tokens ({p}% more).",
    "compare.same": "Both use about the same number of tokens.",

    "library.heading": "Saved prompts",
    "library.empty": "Nothing saved yet. Build a prompt and save it.",
    "library.updated": "Updated {date}",
    "library.loaded": "Loaded “{name}”.",
    "library.deleted": "Deleted.",
    "btn.load": "Load",
    "btn.delete": "Delete",
    "btn.export": "Export JSON",
    "btn.import": "Import JSON",
    "library.imported": "Imported {n} prompts.",
    "library.importedSkipped": "Imported {n} prompts, skipped {s} invalid.",
    "err.invalidFile": "That file isn't a valid Prompt Workbench export.",

    "footer.privacy": "No accounts, no tracking, no server. Saved prompts stay in this browser.",
    "footer.source": "Source code",

    "example.role": "a senior Android developer",
    "example.context": "I am building an expense tracker app in Kotlin with Jetpack Compose and Room.",
    "example.task": "Add a monthly summary screen that shows the total spent per category.",
    "example.steps": "Read the existing Expense entity and DAO\nAdd a query that sums amounts by category for a given month\nCreate a ViewModel that exposes the result as a StateFlow\nBuild the Compose screen with a list of categories and totals\nWrite unit tests for the ViewModel",
    "example.constraints": "Use only Jetpack libraries already in the project\nStore money as integer cents\nKeep functions under 30 lines",
    "example.output": "the changed files as code blocks, each preceded by its path",
  },
  es: {
    "app.title": "Prompt Workbench",
    "app.tagline": "Estructura prompts para LLMs y mide su tamaño. Todo se ejecuta en tu navegador.",
    "lang.switchTo": "Cambiar a inglés",
    "tab.builder": "Constructor",
    "tab.compare": "Comparar",
    "tab.library": "Biblioteca",

    "builder.heading": "Describe el requerimiento",
    "field.role": "Rol",
    "field.role.ph": "p. ej. un desarrollador Android senior",
    "field.context": "Contexto",
    "field.context.ph": "Antecedentes que el modelo necesita",
    "field.task": "Tarea",
    "field.task.ph": "¿Qué debe hacer el modelo?",
    "field.steps": "Pasos (uno por línea)",
    "field.constraints": "Restricciones (una por línea)",
    "field.output": "Formato de salida",
    "field.output.ph": "p. ej. un diff unificado",
    "btn.example": "Cargar ejemplo",
    "btn.clear": "Limpiar",

    "result.heading": "Prompt generado",
    "style.legend": "Estilo",
    "style.prose": "Prosa",
    "style.sections": "Secciones",
    "style.compact": "Compacto",
    "stat.tokens": "≈ tokens",
    "stat.words": "palabras",
    "stat.chars": "caracteres",
    "btn.copy": "Copiar",
    "copy.done": "Copiado",
    "copy.failed": "No se pudo copiar. Selecciona el texto y cópialo manualmente.",

    "styles.heading": "Mismo contenido, tres estilos",
    "styles.col.style": "Estilo",
    "styles.col.tokens": "≈ tokens",
    "styles.col.vs": "vs. Secciones",
    "styles.baseline": "base",
    "styles.note": "Solo son estimaciones. Menos tokens es más barato y rápido, pero comprueba que el modelo siga bien el prompt.",

    "save.label": "Nombre",
    "save.ph": "Ponle nombre a este prompt",
    "btn.save": "Guardar en la biblioteca",
    "save.done": "Guardado",
    "save.nameRequired": "Escribe un nombre primero.",
    "err.storage": "El almacenamiento del navegador no está disponible, no se guardó nada.",

    "compare.heading": "Compara dos prompts",
    "compare.a": "Versión A",
    "compare.b": "Versión B",
    "compare.fromBuilder": "Usar el prompt del constructor como A",
    "compare.metric": "Métrica",
    "compare.noBase": "Escribe algo en la versión A para ver la diferencia.",
    "compare.fewer": "B usa {n} tokens menos ({p}% menos).",
    "compare.more": "B usa {n} tokens más ({p}% más).",
    "compare.same": "Ambos usan aproximadamente los mismos tokens.",

    "library.heading": "Prompts guardados",
    "library.empty": "Aún no hay nada guardado. Crea un prompt y guárdalo.",
    "library.updated": "Actualizado el {date}",
    "library.loaded": "Se cargó “{name}”.",
    "library.deleted": "Eliminado.",
    "btn.load": "Cargar",
    "btn.delete": "Eliminar",
    "btn.export": "Exportar JSON",
    "btn.import": "Importar JSON",
    "library.imported": "Se importaron {n} prompts.",
    "library.importedSkipped": "Se importaron {n} prompts y se omitieron {s} no válidos.",
    "err.invalidFile": "Ese archivo no es una exportación válida de Prompt Workbench.",

    "footer.privacy": "Sin cuentas, sin rastreo, sin servidor. Los prompts guardados se quedan en este navegador.",
    "footer.source": "Código fuente",

    "example.role": "un desarrollador Android senior",
    "example.context": "Estoy creando una app de control de gastos en Kotlin con Jetpack Compose y Room.",
    "example.task": "Agrega una pantalla de resumen mensual que muestre el total gastado por categoría.",
    "example.steps": "Lee la entidad Expense y el DAO existentes\nAgrega una consulta que sume los montos por categoría en un mes dado\nCrea un ViewModel que exponga el resultado como StateFlow\nConstruye la pantalla en Compose con la lista de categorías y totales\nEscribe pruebas unitarias para el ViewModel",
    "example.constraints": "Usa solo librerías de Jetpack que ya estén en el proyecto\nGuarda el dinero como centavos enteros\nMantén las funciones en menos de 30 líneas",
    "example.output": "los archivos modificados como bloques de código, cada uno precedido por su ruta",
  },
};

export function detectLanguage(navigatorLike) {
  const language = (navigatorLike?.language ?? "en").toLowerCase();
  return language.startsWith("es") ? "es" : "en";
}

export function createI18n(initial = "en") {
  let current = STRINGS[initial] ? initial : "en";
  return {
    get lang() {
      return current;
    },
    setLang(lang) {
      if (STRINGS[lang]) current = lang;
    },
    /** Looks up a string and fills {placeholders}. Falls back to English, then to the key itself. */
    t(key, params = {}) {
      const template = STRINGS[current][key] ?? STRINGS.en[key] ?? key;
      return template.replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? `{${name}}`));
    },
  };
}
