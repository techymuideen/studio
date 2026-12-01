import { useState, useCallback } from "react";

import Rainbow from "../../../ui/Rainbow";
import ProjectItem from "./ProjectItem";
import parcelflowShop from "../../../assets/parcelflow-shop.jpg";
import odavis from "../../../assets/odavis.jpg";
import ijinle from "../../../assets/ijinle.jpg";
import advicerr from "../../../assets/advicerr.png";
import studio from "../../../assets/Studio.png";
import kasua from "../../../assets/kasua.png";
import skybudget from "../../../assets/skybudget.png";
import fontassess from "../../../assets/font-assessment.png";
import ProjectsFilter from "./ProjectsFilter";

const webprojects = [
  {
    title: "Parcelflow Shop",
    description:
      "The official store for Parcelflow-approved tools, supplies and services",
    status: "completed",
    live: "https://shop.parcelflow.io/",
    stack: [
      { name: "next-dot-js" },
      { name: "react" },
      { name: "tailwindcss" },
    ],
    img: parcelflowShop,
    disable: true,
  },
  {
    title: "Odavis",
    description:
      "Student project management with a real-time Kanban board, contribution tracking and peer evaluation",
    status: "completed",
    live: "https://odavis.vercel.app/",
    stack: [
      { name: "next-dot-js" },
      { name: "react" },
      { name: "typescript" },
      { name: "tailwindcss" },
      { name: "nestjs" },
      { name: "mongodb" },
    ],
    img: odavis,
    disable: true,
  },
  {
    title: "Ìjìnlẹ̀",
    description:
      "A free, gamified app for Yoruba speakers to go deeper: proverbs, idioms, tone and grammar",
    status: "completed",
    live: "https://ijinle.app/",
    stack: [
      { name: "next-dot-js" },
      { name: "react" },
      { name: "typescript" },
      { name: "tailwindcss" },
      { name: "nestjs" },
      { name: "mongodb" },
    ],
    img: ijinle,
    disable: true,
  },
  {
    title: "Sky Budget",
    description: "A web application for Sky Budget Logistics company",
    status: "completed",
    live: "https://skybudgetlogistics.com",
    stack: [{ name: "javascript" }, { name: "react" }, { name: "tailwindcss" }],
    img: skybudget,
    disable: true,
  },
  {
    title: "Kasua",
    description: "An ecommerce platform that connect sellers with buyers",
    status: "uncompleted",
    img: kasua,
    github: "https://github.com/techymuideen/kasua",
    live: "https://kasua.vercel.app/",
    stack: [
      { name: "react" },
      { name: "tailwindcss" },
      { name: "node-dot-js" },
      { name: "expressjs" },
      { name: "mongodb" },
    ],
  },
  {
    title: "Font Assessment",
    description: "A technical interview task for a frontend developer role",
    status: "completed",
    img: fontassess,
    github: "https://github.com/techymuideen/Font-assesment",
    live: "https://font-assesment.vercel.app/",
    stack: [{ name: "react" }, { name: "tailwindcss" }, { name: "typescript" }],
  },
  {
    title: "Pop Studio",
    description: "My current portfolio site!😍😎",
    status: "uncompleted",
    img: studio,
    live: "https://techymuideen.github.io/studio",
    stack: [
      { name: "html5" },
      { name: "css3" },
      { name: "javascript" },
      { name: "react" },
      { name: "tailwindcss" },
    ],
    disable: true,
  },
  {
    title: "Advicerr",
    description: "A simple app that generate random advice.",
    status: "completed",
    img: advicerr,
    github: "https://github.com/techymuideen/AdviceGenerator",
    live: "https://advicerr.netlify.app/",
    stack: [
      { name: "html5" },
      { name: "css3" },
      { name: "javascript" },
      { name: "sass" },
    ],
  },
];

const WebProjects = () => {
  const [realFilteredProjects, setRealFilteredProjects] = useState(webprojects);

  const filteredProjectsHandler = useCallback((selectedStack) => {
    const filteredProjects =
      selectedStack.length === 0
        ? webprojects
        : webprojects.filter((project) =>
            selectedStack.some((selectedTech) =>
              project.stack.some((tech) => tech.name === selectedTech),
            ),
          );

    setRealFilteredProjects(filteredProjects);
  }, []);

  return (
    <div>
      <h2 className="mb-10 ml-10 text-3xl font-light text-light-black lg:text-5xl dark:text-[#fff]">
        Web Projects{" "}
        <span className="hidden text-2xl lg:inline">
          (Some things I've built)
        </span>
      </h2>
      <div className="h-[6px] shadow-md">
        <Rainbow />
      </div>

      <div className="flex gap-5 pt-10">
        <div className="flex-[100%] lg:flex-[70%]">
          <ProjectItem projects={realFilteredProjects} />
        </div>
        <div className="flex[0%] relative lg:flex-[30%]">
          <ProjectsFilter onSelect={filteredProjectsHandler} />
        </div>
      </div>
    </div>
  );
};

export default WebProjects;
