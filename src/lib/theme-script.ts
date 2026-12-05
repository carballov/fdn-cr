// Script en línea que aplica el modo oscuro antes de pintar la página.
// Vive aquí para que next.config.ts calcule su hash sha256 y lo permita en la CSP.
// Si cambia este texto, el hash se recalcula solo en el siguiente build.
export const THEME_SCRIPT = `try{var t=localStorage.getItem("fdn-tema");if(t==="oscuro"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;
