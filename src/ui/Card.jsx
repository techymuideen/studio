import Rainbow from "./Rainbow";

const Card = () => {
  return (
    <div
      data-aos="fade-right"
      className="box bg-[#F1F1F1] px-8 py-7 lg:px-12 lg:py-14 backdrop-blur-[1px] transition-all duration-300 hover:backdrop-blur-sm dark:bg-[#131313] dark:text-white "
    >
      <h1 className="mb-3 text-[34px] font-light">Projects</h1>
      <div className="h-[10px]">
        <Rainbow />
      </div>
      <p className="mt-4 hidden text-2xl font-light leading-10 lg:block">
        As I continue to learn and grow as a developer, these are some of the
        results of my endeavours so far...
      </p>
    </div>
  );
};

export default Card;
