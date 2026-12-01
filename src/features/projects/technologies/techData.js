/**
 * The Tech Directory tree. Branches have `children`; leaves can be selected
 * and show their details on the right.
 *
 * Leaf fields:
 * - icon: a name from assets/sprite.svg
 * - color: the brand colour for the big logo (omit to use the text colour)
 * - art: "macbook" draws the MacBook Pro instead of the logo
 * - blurb: one line shown under the name
 */
const techTree = [
  {
    id: "home-setup",
    name: "My Home Setup",
    icon: "home",
    children: [
      {
        id: "laptop",
        name: "My Laptop",
        icon: "computer",
        art: "macbook",
        blurb:
          "MacBook Pro with the Apple M3 chip. Everything on this site is built on it.",
      },
      {
        id: "software",
        name: "My Software",
        icon: "integration_instructions",
        children: [
          {
            id: "vscode",
            name: "VS Code",
            icon: "visualstudiocode",
            color: "#007ACC",
            blurb:
              "My editor for everything, from React components to NestJS modules.",
          },
          {
            id: "terminal",
            name: "Terminal",
            icon: "terminal",
            blurb:
              "Git, npm and dev servers: the macOS Terminal is always open.",
          },
          {
            id: "claude-code",
            name: "Claude Code",
            icon: "claude",
            color: "#D97757",
            blurb: "My AI pair programmer, right in the terminal and editor.",
          },
        ],
      },
    ],
  },
  {
    id: "front-end",
    name: "Front End Technologies",
    icon: "personal_video",
    children: [
      {
        id: "languages",
        name: "Languages / Basics",
        icon: "translate",
        children: [
          {
            id: "html",
            name: "HTML",
            icon: "html5",
            color: "#E34F26",
            blurb:
              "The structure of every page, written with accessibility in mind.",
          },
          {
            id: "css",
            name: "CSS",
            icon: "css3",
            color: "#1572B6",
            blurb: "Layout, animation and responsive design.",
          },
          {
            id: "javascript",
            name: "Javascript (ES6)",
            icon: "javascript",
            color: "#F7DF1E",
            blurb: "The language of the web, front end and back end.",
          },
          {
            id: "typescript",
            name: "Typescript",
            icon: "typescript",
            color: "#3178C6",
            blurb:
              "JavaScript with types, for code that is easier to change safely.",
          },
        ],
      },
      {
        id: "frameworks",
        name: "Frameworks",
        icon: "architecture",
        children: [
          {
            id: "react",
            name: "React",
            icon: "react",
            color: "#61DAFB",
            blurb:
              "A library for building user interfaces out of components. This site is built with it.",
          },
          {
            id: "nextjs",
            name: "NextJs",
            icon: "next-dot-js",
            blurb:
              "React with routing, server rendering and API routes built in.",
          },
        ],
      },
      {
        id: "libraries",
        name: "Libraries",
        icon: "tools",
        children: [
          {
            id: "wordpress",
            name: "Wordpress",
            icon: "wordpress",
            color: "#21759B",
            blurb: "Content-managed sites that clients can update themselves.",
          },
          {
            id: "bootstrap",
            name: "Bootstrap",
            icon: "bootstrap",
            color: "#7952B3",
            blurb: "A component kit for getting responsive layouts up quickly.",
          },
          {
            id: "sass",
            name: "Sass",
            icon: "sass",
            color: "#CC6699",
            blurb: "CSS with variables, nesting and mixins.",
          },
          {
            id: "tailwind",
            name: "Tailwindcss",
            icon: "tailwindcss",
            color: "#06B6D4",
            blurb:
              "Utility-first CSS. Every page of this site is styled with it.",
          },
        ],
      },
    ],
  },
  {
    id: "back-end",
    name: "Back End Technologies",
    icon: "storage",
    children: [
      {
        id: "node",
        name: "Node js",
        icon: "node-dot-js",
        color: "#5FA04E",
        blurb: "JavaScript on the server.",
      },
      {
        id: "express",
        name: "ExpressJs",
        icon: "expressjs",
        blurb: "A small, flexible web framework for Node.",
      },
      {
        id: "nestjs",
        name: "NestJs",
        icon: "nestjs",
        color: "#E0234E",
        blurb:
          "Structured Node APIs with modules and dependency injection. It runs this site's Blog, Library and Music API.",
      },
      {
        id: "mysql",
        name: "MySQL",
        icon: "database",
        color: "#4479A1",
        blurb: "A relational database for structured data.",
      },
      {
        id: "mongodb",
        name: "MongoDb",
        icon: "mongodb",
        color: "#47A248",
        blurb:
          "A document database. It stores this site's posts, books and tracks.",
      },
      {
        id: "firebase",
        name: "Firebase",
        icon: "firebase",
        color: "#FFCA28",
        blurb: "Hosting, auth and a realtime database from Google.",
      },
    ],
  },
];

export default techTree;
