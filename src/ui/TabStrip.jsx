import { useCallback, useEffect, useRef, useState } from "react";

const Chevron = ({ flip }) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={flip ? "rotate-180" : ""}
  >
    <path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
  </svg>
);

const Arrow = ({ side, disabled, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={side === "left" ? "Scroll tabs left" : "Scroll tabs right"}
    className="flex w-10 shrink-0 items-center justify-center text-gray-800 transition-opacity hover:text-pink disabled:pointer-events-none disabled:opacity-25 dark:text-white"
  >
    <Chevron flip={side === "right"} />
  </button>
);

/**
 * A row of tabs that stays on one line. When the tabs don't fit (small
 * screens) it scrolls sideways and shows ‹ › arrows; the active tab is kept in
 * view. Pass the tabs as children and something that changes when the active
 * tab changes as `activeKey`. The active tab is found by aria-current="page"
 * (what NavLink sets) or aria-selected="true". `plain` drops the white bar
 * background; `gap` adds spacing classes between items (e.g. for cards).
 */
const TabStrip = ({
  children,
  activeKey,
  className = "",
  plain = false,
  gap = "",
}) => {
  const strip = useRef(null);
  const [edges, setEdges] = useState({ atStart: true, atEnd: true });

  const measure = useCallback(() => {
    const el = strip.current;
    if (!el) return;
    setEdges({
      atStart: el.scrollLeft <= 1,
      atEnd: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
    });
  }, []);

  useEffect(() => {
    const el = strip.current;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      resize.disconnect();
    };
  }, [measure]);

  // Bring the active tab to the middle when it changes.
  useEffect(() => {
    const el = strip.current;
    const active = el?.querySelector(
      '[aria-current="page"], [aria-selected="true"]',
    );
    if (!active || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({
      left: active.offsetLeft - (el.clientWidth - active.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [activeKey]);

  const scrollBy = (direction) => {
    const el = strip.current;
    el.scrollBy({ left: direction * el.clientWidth * 0.7, behavior: "smooth" });
  };

  const overflowing = !(edges.atStart && edges.atEnd);

  return (
    <div
      className={`flex items-stretch ${
        plain ? "" : "bg-[#fff] dark:bg-neum-bg-dark"
      } ${className}`}
    >
      {overflowing && (
        <Arrow
          side="left"
          disabled={edges.atStart}
          onClick={() => scrollBy(-1)}
        />
      )}
      <div
        ref={strip}
        className={`no-scrollbar relative flex flex-1 overflow-x-auto scroll-smooth ${gap}`}
      >
        {children}
      </div>
      {overflowing && (
        <Arrow
          side="right"
          disabled={edges.atEnd}
          onClick={() => scrollBy(1)}
        />
      )}
    </div>
  );
};

export default TabStrip;
