import { diffLines, type Change } from "diff";
import * as sass from "sass";
import "./app.css";

const byId = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element #${id}`);
  return element as T;
};

const themeToggle = byId<HTMLButtonElement>("theme-toggle");
const colorSchemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
if (!colorSchemeMeta) throw new Error('Missing meta[name="color-scheme"]');

const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
const isDark = () => {
  const override = localStorage.getItem("color-scheme");
  return override === null ? systemDark.matches : override === "dark";
};

themeToggle.addEventListener("click", () => {
  const target = isDark() ? "light" : "dark";
  const override = target === (systemDark.matches ? "dark" : "light") ? null : target;
  if (override === null) localStorage.removeItem("color-scheme");
  else localStorage.setItem("color-scheme", override);
  colorSchemeMeta.content = override ?? "light dark";
});

window.addEventListener("storage", () => {
  colorSchemeMeta.content = localStorage.getItem("color-scheme") ?? "light dark";
});

const scssInputs = [
  byId<HTMLTextAreaElement>("scss1"),
  byId<HTMLTextAreaElement>("scss2"),
] as const;
const errorEls = [byId("error1"), byId("error2")] as const;
const cssEls = [byId("css1"), byId("css2")] as const;
const diffEl = byId("diff");
const cssValues = ["", ""];

const compileSCSS = async (scss: string, errorEl: HTMLElement): Promise<string> => {
  if (!scss.trim()) {
    errorEl.textContent = "-";
    errorEl.hidden = false;
    return "";
  }

  try {
    const result = await sass.compileStringAsync(scss);
    errorEl.textContent = "";
    errorEl.hidden = true;
    return result.css;
  } catch (error: unknown) {
    const { sassMessage, message } = error as { sassMessage?: string; message?: string };
    errorEl.textContent = sassMessage || message || "Compilation error";
    errorEl.hidden = false;
    return "";
  }
};

const renderDiff = (css1: string, css2: string) => {
  const parts: Change[] = diffLines(css1, css2);
  diffEl.replaceChildren(
    ...parts.map((part) => {
      const span = document.createElement("span");
      span.className = part.added
        ? "diff__line diff__line--added"
        : part.removed
          ? "diff__line diff__line--removed"
          : "diff__line";
      span.textContent = part.value;
      return span;
    }),
  );
};

const update = async (index: 0 | 1) => {
  const css = await compileSCSS(scssInputs[index].value, errorEls[index]);
  cssValues[index] = css;
  cssEls[index].textContent = css;
  if (cssValues[0] && cssValues[1]) renderDiff(cssValues[0], cssValues[1]);
};

scssInputs[0].addEventListener("input", () => void update(0));
scssInputs[1].addEventListener("input", () => void update(1));

void update(0);
void update(1);
