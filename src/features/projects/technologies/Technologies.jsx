import Rainbow from "../../../ui/Rainbow";
import TechDirectory from "./TechDirectory";

const Technologies = () => {
  return (
    <div>
      <h2 className="mb-10 ml-10 text-3xl font-light text-light-black lg:text-5xl dark:text-[#fff]">
        Technologies{" "}
        <span className="hidden text-2xl lg:inline">
          (Stuff I work with and use)
        </span>
      </h2>
      <div className="h-2">
        <Rainbow />
      </div>
      <TechDirectory />
    </div>
  );
};

export default Technologies;
