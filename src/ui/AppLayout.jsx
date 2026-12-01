import { useCallback, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import SideBar from "./SideBar";
import ThemeContext from "../../store/theme-context";
import AccentPicker from "./theme/AccentPicker";
import { MusicProvider, PageBottom } from "../features/music/MusicPlayer";
import { applyAccent, saveAccent, savedAccent } from "./theme/accents";
import { load, save } from "../utils/storage";

const THEME_KEY = "studio-theme";

const AppLayout = () => {
  // First-time visitors get the dark theme; after that, their own choice.
  const [dark, setDark] = useState(() => load(THEME_KEY, "dark") !== "light");
  useEffect(() => {
    save(THEME_KEY, dark ? "dark" : "light");
  }, [dark]);
  const [accent, setAccent] = useState(savedAccent);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    applyAccent(accent);
    saveAccent(accent);
  }, [accent]);

  const togglePalette = useCallback(() => setPaletteOpen((open) => !open), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const [toggleSideBar, setToggleSideBar] = useState(() => {
    // Check screen size during initialization
    return !window.matchMedia("(max-width: 1024px)").matches;
  });

  useEffect(() => {
    const handleResize = () => {
      if (window.matchMedia("(max-width: 1024px)").matches) {
        setToggleSideBar(false);
      } else {
        setToggleSideBar(true);
      }
    };

    // Set initial state based on current screen size
    handleResize();

    // Listen for resize events
    window.addEventListener("resize", handleResize);

    // Cleanup event listener on unmount
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const changeDarkHandler = () => {
    setDark((prevState) => !prevState);
  };

  const toggleSideBarHandler = () => {
    setToggleSideBar((prevState) => !prevState);
  };

  return (
    <ThemeContext.Provider
      value={{
        darkTheme: dark,
        onChangeTheme: changeDarkHandler,
        toggleState: toggleSideBar,
        onToggle: toggleSideBarHandler,
        accent,
        onChangeAccent: setAccent,
        paletteOpen,
        onTogglePalette: togglePalette,
        onClosePalette: closePalette,
      }}
    >
      {/* one music player for the whole site, so songs keep playing across pages */}
      <MusicProvider>
        <div
          className={`flex w-[100%]   ${dark ? "dark bg-black" : "bg-white"} `}
          id="overlays"
        >
          <SideBar />
          <AccentPicker />
          <div className="border-1 -z-0 w-[100%] flex-1">
            <Header />
            <main className="min-h-page">
              {toggleSideBar && (
                <div
                  onClick={toggleSideBarHandler}
                  className=" fixed left-0 top-0 z-10 h-[100vh] w-[100%] bg-[#0008] backdrop-blur-sm lg:hidden"
                />
              )}
              <Outlet />
            </main>
            {/* the music bar, or the footer once the bar is closed */}
            <PageBottom />
          </div>
        </div>
      </MusicProvider>
    </ThemeContext.Provider>
  );
};

export default AppLayout;
