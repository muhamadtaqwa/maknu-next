export const themeStorageKey = "maknu-theme";

export const initializeTheme = `
(() => {
    let saved;
    try {
        saved = localStorage.getItem(${JSON.stringify(themeStorageKey)});
    } catch {}
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme =
        saved === "dark" || saved === "light" ? saved : prefersDark ? "dark" : "light";
})();
`;
