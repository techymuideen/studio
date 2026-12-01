import { useContext, useEffect, useRef } from "react";
import ThemeContext from "../../../store/theme-context";
import Rainbow from "../Rainbow";
import Svg from "../Svg";
import { ACCENTS } from "./accents";

export const PaletteIcon = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 3a9 9 0 0 0 0 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8Zm-5.5 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm3 4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z" />
  </svg>
);

/** Popover with accent swatches. Open/closed state lives in ThemeContext. */
const AccentPicker = () => {
  const ctx = useContext(ThemeContext);
  const panel = useRef(null);
  const { paletteOpen, onClosePalette } = ctx;

  useEffect(() => {
    if (!paletteOpen) return undefined;
    const onKey = (event) => event.key === "Escape" && onClosePalette();
    const onClick = (event) => {
      if (event.target.closest("[data-palette-toggle]")) return;
      if (panel.current && !panel.current.contains(event.target)) onClosePalette();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    panel.current?.querySelector("[aria-checked='true']")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [paletteOpen, onClosePalette]);

  if (!paletteOpen) return null;

  return (
    <div
      ref={panel}
      role="dialog"
      aria-label="Choose an accent colour"
      className="fixed right-4 top-20 z-50 w-[260px] animate-wiggle overflow-hidden rounded-2xl bg-[#fff] shadow-modalbox dark:bg-[#1E1E1E]"
    >
      <div className="flex items-center p-4 pb-3">
        <h3 className="text-lg font-medium text-light-black dark:text-[#fff]">Accent colour</h3>
        <button
          type="button"
          onClick={onClosePalette}
          aria-label="Close"
          className="ml-auto flex rounded-full p-2 text-gray-700 hover:bg-ash dark:text-white dark:hover:bg-neum-bg-dark"
        >
          <Svg name="close" size={14} />
        </button>
      </div>
      <div className="h-[3px]">
        <Rainbow />
      </div>
      <div role="radiogroup" className="grid grid-cols-4 gap-3 p-4">
        {ACCENTS.map(({ name, hex }) => {
          const selected = ctx.accent === hex;
          return (
            <button
              key={hex}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={name}
              title={name}
              onClick={() => ctx.onChangeAccent(hex)}
              className={`flex aspect-square items-center justify-center rounded-full transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:ring-offset-[#1E1E1E] ${
                selected ? "ring-2 ring-offset-2 dark:ring-offset-[#1E1E1E]" : ""
              }`}
              style={{ background: hex, "--tw-ring-color": hex }}
            >
              {selected && <Svg name="check" size={18} color="#fff" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AccentPicker;
