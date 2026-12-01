import { useContext, useRef } from "react";
import ThemeContext from "../../store/theme-context";
import usePublishHeight from "./usePublishHeight";
import { useMusic } from "../features/music/MusicPlayer";

const now = new Date();
const year = now.getFullYear();

const Footer = () => {
  const ctx = useContext(ThemeContext);
  const music = useMusic();
  const bar = useRef(null);
  // Publish the footer's height as --footer-h (see .min-h-page in index.css).
  usePublishHeight(bar, "--footer-h");

  return (
    <div
      ref={bar}
      className="flex w-[100%] gap-4 bg-[#fff] px-8 py-2 text-pink dark:bg-black"
    >
      <p className="text-base font-normal text-light-black dark:text-[#fff]">
        &copy; {year}
      </p>

      {/* reopens the music bar (which replaces this footer while open) */}
      <button
        type="button"
        className="ml-auto"
        onClick={() => music?.setBarOpen(true)}
      >
        Music <span className="hidden lg:inline">Player</span> 🎵
      </button>
      <button type="button" data-palette-toggle onClick={ctx.onTogglePalette}>
        <span className="hidden lg:inline">Try out different</span> colors 🎨
      </button>
    </div>
  );
};

export default Footer;
