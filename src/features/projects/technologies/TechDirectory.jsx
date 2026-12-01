import { useRef, useState } from "react";
import Svg from "../../../ui/Svg";
import MacBookPro from "./MacBookPro";
import techTree from "./techData";

const ROW =
  "flex w-full items-center gap-3 rounded-full py-2.5 pr-4 text-left transition-colors duration-150";

/** One node of the tree: a branch you can open, or a leaf you can select. */
const TreeNode = ({ node, depth, open, onToggle, selectedId, onSelect }) => {
  const indent = { paddingLeft: `${12 + depth * 24}px` };

  if (node.children) {
    const isOpen = open.has(node.id);
    return (
      <li>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => onToggle(node.id)}
          className={`${ROW} hover:bg-darkash dark:hover:bg-neum-bg-dark`}
          style={indent}
        >
          <Svg
            name={isOpen ? "arrow_drop_down" : "arrow_right"}
            size={22}
            className="-mr-2 shrink-0"
          />
          <Svg name={node.icon} size={22} className="shrink-0" />
          <span>{node.name}</span>
        </button>
        {isOpen && (
          <ul className="mt-1 flex flex-col gap-1">
            {node.children.map((child) => (
              <TreeNode
                key={child.id}
                node={child}
                depth={depth + 1}
                open={open}
                onToggle={onToggle}
                selectedId={selectedId}
                onSelect={onSelect}
              />
            ))}
          </ul>
        )}
      </li>
    );
  }

  const active = node.id === selectedId;
  return (
    <li>
      <button
        type="button"
        aria-pressed={active}
        onClick={() => onSelect(node)}
        className={`${ROW} ${
          active
            ? "bg-lightpink text-pink dark:bg-lightpink-dark"
            : "hover:bg-darkash dark:hover:bg-neum-bg-dark"
        }`}
        // Leaves line their icon up under the parent's icon, past the caret.
        style={{ paddingLeft: `${12 + depth * 24 + 14}px` }}
      >
        <Svg name={node.icon} size={22} className="shrink-0" />
        <span>{node.name}</span>
      </button>
    </li>
  );
};

/** The right-hand panel: the selected technology, big. */
const Details = ({ tech }) => {
  if (!tech) {
    return (
      <p className="text-xl font-light text-[#9e9e9e] dark:text-[#bdbdbd]">
        Select a Technology
      </p>
    );
  }
  return (
    <div key={tech.id} className="tech-pop mx-auto w-[85%] text-center">
      <div className="mx-auto flex min-h-[180px] items-center justify-center">
        {tech.art === "macbook" ? (
          <MacBookPro className="h-auto w-full max-w-[360px] drop-shadow-xl" />
        ) : (
          <Svg
            name={tech.icon}
            size={150}
            color={tech.color ?? "currentcolor"}
            className="text-gray-800 drop-shadow-md dark:text-white"
          />
        )}
      </div>
      <h3 className="mt-6 flex items-center justify-center gap-2 text-3xl font-light text-gray-800 lg:text-4xl dark:text-[#e0e0e0]">
        <Svg name={tech.icon} size={34} className="shrink-0" />
        {tech.name}
      </h3>
      {tech.blurb && (
        <p className="mx-auto mt-4 max-w-md text-base text-gray-600 dark:text-[#bdbdbd]">
          {tech.blurb}
        </p>
      )}
    </div>
  );
};

const TechDirectory = () => {
  const [open, setOpen] = useState(() => new Set());
  const [selected, setSelected] = useState(null);
  const panel = useRef(null);

  const toggle = (id) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const select = (tech) => {
    setSelected(tech);
    // On small screens the panel sits above the tree: bring it into view.
    const box = panel.current?.getBoundingClientRect();
    if (box && box.top < 0) {
      panel.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="mt-4 overflow-clip rounded-md bg-[#fff] shadow-md dark:bg-[#1E1E1E]">
      <h2 className="bg-[#3F51B5] p-4 text-2xl font-normal text-[#fff]">
        Tech Directory
      </h2>
      <div className="flex flex-col-reverse md:flex-row md:items-start">
        <nav
          aria-label="Technologies"
          className="py-6 text-base text-[rgba(0,0,0,.8)] md:w-[40%] md:border-r md:border-[#0000001f] md:px-3 dark:text-white md:dark:border-[#ffffff1f]"
        >
          <ul className="flex flex-col gap-1 px-3 md:px-0">
            {techTree.map((node) => (
              <TreeNode
                key={node.id}
                node={node}
                depth={0}
                open={open}
                onToggle={toggle}
                selectedId={selected?.id}
                onSelect={select}
              />
            ))}
          </ul>
        </nav>
        <section
          ref={panel}
          aria-live="polite"
          className="flex min-h-[320px] scroll-mt-[calc(var(--header-h,64px)+12px)] items-center justify-center border-b border-[#0000001f] px-4 py-12 md:sticky md:top-[calc(var(--header-h,64px)+16px)] md:min-h-[380px] md:flex-1 md:border-b-0 dark:border-[#ffffff1f]"
        >
          <Details tech={selected} />
        </section>
      </div>
    </div>
  );
};

export default TechDirectory;
