/**
 * The technologies I work with, in the order the About page shows them.
 * `name` is the icon in assets/sprite.svg; `icon` is the display name shown
 * when you hover an icon. These names are the standard used across the site
 * (About page, project cards).
 */
const skills = [
  { name: "html5", icon: "HTML5" },
  { name: "css3", icon: "CSS3" },
  { name: "javascript", icon: "Javascript" },
  { name: "typescript", icon: "Typescript" },

  { name: "sass", icon: "Sass" },
  { name: "tailwindcss", icon: "Tailwind" },
  { name: "bootstrap", icon: "Bootstrap" },

  { name: "react", icon: "React" },
  { name: "next-dot-js", icon: "Nextjs" },

  { name: "node-dot-js", icon: "Nodejs" },
  { name: "expressjs", icon: "ExpressJs" },
  { name: "nestjs", icon: "NestJs" },

  { name: "mysql", icon: "MySQL" },
  { name: "mongodb", icon: "MongoDB" },

  { name: "firebase", icon: "Firebase" },
  { name: "wordpress", icon: "Wordpress" },
];

const labels = Object.fromEntries(
  skills.map((skill) => [skill.name, skill.icon]),
);

/** The display name for an icon name, e.g. "next-dot-js" → "Nextjs". */
export const skillName = (name) => labels[name] ?? name;

export default skills;
