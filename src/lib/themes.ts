// Night & Gold theme: light (default) and dark ("night") mode.
export const MODE_KEY = "mt-mode";

// Runs in <head> before first paint: saved choice, else the device setting.
export const modeScript = `try{var m=localStorage.getItem("${MODE_KEY}");if(m==="dark"||(!m&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.setAttribute("data-theme","night")}catch(e){}`;
