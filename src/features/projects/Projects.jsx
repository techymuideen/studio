import { useContext, useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useOutlet } from "react-router-dom";
import Card from "../../ui/Card";
import CityIllustration from "../../ui/CityIllustration";
import FlyingDrone from "../../ui/FlyingDrone";
import TabStrip from "../../ui/TabStrip";

import ThemeContext from "../../../store/theme-context";

const TABS = [
  { to: "/projects", label: "Web Projects", end: true },
  { to: "/projects/technologies", label: "Technologies" },
  { to: "/projects/myprocess", label: "My Process" },
];

/** One line, scrolls sideways on small screens; fills the width from lg up. */
const tabClass = (isActive) =>
  `shrink-0 whitespace-nowrap px-6 py-3 text-center font-medium uppercase lg:flex-1 ${
    isActive
      ? "border-b-4 border-pink text-pink hover:bg-lightpink hover:dark:bg-lightpink-dark"
      : "hover:bg-ash dark:text-ash dark:hover:bg-[rgb(45,45,45)]"
  }`;

/** How long the old tab takes to slide out (matches .tab-going). */
const GOING_MS = 300;

/**
 * The tab's page, with the reference site's tab transition: the old tab
 * slides out to the left, then the new one slides in from the left.
 */
const AnimatedOutlet = () => {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const latest = useRef(outlet);
  latest.current = outlet;
  const [shown, setShown] = useState({ path: pathname, outlet, phase: "idle" });

  useEffect(() => {
    if (pathname === shown.path) return undefined;
    setShown((s) => ({ ...s, phase: "going" }));
    const timer = setTimeout(
      () =>
        setShown({ path: pathname, outlet: latest.current, phase: "coming" }),
      GOING_MS,
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const className =
    shown.phase === "going"
      ? "tab-going"
      : shown.phase === "coming"
        ? "tab-coming"
        : "";
  return (
    <div key={shown.path} className={className}>
      {shown.path === pathname ? outlet : shown.outlet}
    </div>
  );
};

const Projects = () => {
  const ctx = useContext(ThemeContext);
  const { pathname } = useLocation();

  return (
    <div className="min-h-page flow-root bg-[#EFEFEF] dark:bg-black">
      {/* Hero: stacked on small screens (title card over a full-width city),
          side by side from lg up. */}
      <div className="relative mb-10 mt-6 flex flex-col lg:ml-4 lg:mt-10 lg:flex-row lg:items-center">
        <div className="relative z-[1] mx-4 lg:mx-0 lg:flex-[50%]">
          <Card />
        </div>
        <div className="relative -mt-10 h-[340px] overflow-hidden sm:h-[460px] md:h-[520px] lg:mt-0 lg:h-auto lg:min-h-[380px] lg:flex-[50%] lg:[mask-image:linear-gradient(to_right,transparent,black_18%)]">
          <CityIllustration className="absolute inset-0 h-full w-full" />
        </div>
        <FlyingDrone />
      </div>

      <div className="h-[10px] bg-gradient-to-r from-pink to-[#9C27B0]" />
      <div className="bg-[#F5F5F5] px-4 py-8 dark:bg-black">
        <TabStrip activeKey={pathname}>
          {TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) => tabClass(isActive)}
            >
              {tab.label}
            </NavLink>
          ))}
        </TabStrip>
        <div className="pt-10">
          <AnimatedOutlet />
        </div>
      </div>
    </div>
  );
};

export default Projects;
