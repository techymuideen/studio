import { useLayoutEffect } from "react";

/**
 * Keeps a CSS variable on <html> equal to an element's current height, so
 * layout can subtract it (e.g. --header-h and --footer-h, used by .min-h-page
 * in index.css). When the element unmounts the variable goes back to 0px.
 */
export default function usePublishHeight(ref, variable) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const publish = () =>
      document.documentElement.style.setProperty(
        variable,
        `${el.getBoundingClientRect().height}px`,
      );
    publish();
    const resize = new ResizeObserver(publish);
    resize.observe(el);
    return () => {
      resize.disconnect();
      // gone from the page (e.g. footer swapped for the music bar): no room needed
      document.documentElement.style.setProperty(variable, "0px");
    };
  }, [ref, variable]);
}
