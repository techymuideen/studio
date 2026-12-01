import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Svg from "../../../ui/Svg";
import Popup from "../../../ui/Popup";
import Rainbow from "../../../ui/Rainbow";
import { skillName } from "../../../data/skills";

/** How long a card takes to slide in or out (matches .scroll-x-* in index.css). */
const LEAVE_MS = 300;

const ProjectCard = ({ project, className }) => {
  const completed = project.status === "completed";
  const uncompleted = project.status === "uncompleted";

  return (
    <div
      className={`box flex flex-col rounded-md bg-[#fff] p-0 md:h-[210px] md:flex-row dark:bg-[#1E1E1E] ${className}`}
    >
      <img className=" w-[100%] md:w-[40%]" src={project.img} />
      <div className="block h-1 md:hidden">
        <Rainbow />
      </div>
      <div className="flex w-[100%] flex-col p-5 md:w-[60%]">
        <h3 className="mb-1 text-2xl font-normal text-light-black dark:text-[#fff]">
          {project.title}
        </h3>
        <p className="mb-1 text-sm font-normal text-[rgba(0,0,0,0.6)] dark:text-[rgba(255,255,255,0.7)]">
          {project.description}
        </p>
        <h4 className="text-sm font-bold text-[rgba(0,0,0,0.6)] dark:text-[rgba(255,255,255,0.7)]">
          Status:{" "}
          <span
            className={`font-normal ${
              completed ? "text-[#4CAF50]" : "text-[#9C27B0]"
            }`}
          >
            {completed && "Finished - Deployed"}
            {uncompleted && "In Development"}
          </span>
        </h4>
        <div className="mb-2 mt-auto flex gap-4">
          {project.stack.map((stack, id) => {
            return (
              <Popup key={id} text={skillName(stack.name)}>
                <Svg name={stack.name} />
              </Popup>
            );
          })}
        </div>
        <div className="mt-2 flex gap-3">
          <Link
            target="_blank"
            to={project.github}
            className={`${
              project.disable ? "pointer-events-none opacity-30" : ""
            } marker:hover:bg-currentcolor flex items-center justify-center  gap-2 rounded-sm   bg-ash px-2 py-2 text-base font-medium uppercase text-gray-800 shadow-neum transition-all  duration-150 hover:bg-darkash  hover:shadow-deneum dark:bg-black dark:text-white dark:shadow-neum-dark-2 dark:hover:bg-neum-bg-dark  dark:hover:shadow-neum-dark-3`}
          >
            <Svg name="event_available" color="currentcolor" />
            <span className="hidden sm:inline">Github</span>
          </Link>

          <Link
            target="_blank"
            to={project.live}
            className={`${
              project.isNotLive ? "pointer-events-none opacity-30" : ""
            } marker:hover:bg-currentcolor flex items-center justify-center  gap-2 rounded-sm   bg-ash px-2 py-2 text-base font-medium uppercase text-gray-800 shadow-neum transition-all  duration-150 hover:bg-darkash  hover:shadow-deneum dark:bg-black dark:text-white dark:shadow-neum-dark-2 dark:hover:bg-neum-bg-dark  dark:hover:shadow-neum-dark-3`}
          >
            <Svg name="event_available" color="currentcolor" />
            <span className="hidden sm:inline">Project</span>
          </Link>

          <Link
            target="_blank"
            to="https://github.com/techymuideen"
            className="hover:bg-currentcolor flex items-center justify-center  gap-2 rounded-sm   bg-ash px-2 py-2 text-base font-medium uppercase text-gray-800 shadow-neum transition-all  duration-150 hover:bg-darkash  hover:shadow-deneum dark:bg-black dark:text-white dark:shadow-neum-dark-2 dark:hover:bg-neum-bg-dark  dark:hover:shadow-neum-dark-3"
          >
            <Svg name="event_available" color="currentcolor" />
            <span className="hidden sm:inline">Notes</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

/**
 * The project cards. Like the reference site's scroll-x transition group
 * (keyed by position): cards slide in from the left when they appear, and when
 * a filter makes the list shorter, the cards that drop off the end slide out
 * to the right.
 */
const ProjectItem = ({ projects }) => {
  const previous = useRef(projects);
  const [leaving, setLeaving] = useState([]);

  useLayoutEffect(() => {
    const old = previous.current;
    previous.current = projects;
    if (old.length <= projects.length) {
      setLeaving([]);
      return undefined;
    }
    setLeaving(
      old
        .slice(projects.length)
        .map((project, i) => ({ index: projects.length + i, project })),
    );
    const timer = setTimeout(() => setLeaving([]), LEAVE_MS);
    return () => clearTimeout(timer);
  }, [projects]);

  return (
    <div className="flex flex-col gap-5">
      {projects.map((project, index) => (
        <ProjectCard key={index} project={project} className="scroll-x-enter" />
      ))}
      {leaving
        .filter(({ index }) => index >= projects.length)
        .map(({ index, project }) => (
          <ProjectCard
            key={index}
            project={project}
            className="scroll-x-leave pointer-events-none"
          />
        ))}
    </div>
  );
};

export default ProjectItem;
