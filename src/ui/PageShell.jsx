import Rainbow from "./Rainbow";

/**
 * The page frame shared by Blog, Library and Music:
 * a hero (card + optional illustration), a coloured bar, then the content.
 *
 * With `art`: on small screens the hero is stacked, a slim title card over a
 * full-width illustration. From lg up they sit side by side, the art on
 * `artSide` ("right" by default, or "left" for the mirrored layout), with its
 * inner edge fading into the page.
 *
 * `artBleed`: the art isn't clipped or faded and sits above the card, so parts
 * of it can fly over the card. The page clips overflow on both axes, so the
 * animated art never changes the page's height (which made the scrollbar
 * flicker). On
 * desktop the hero is 380px tall like Projects while the art stays 500px,
 * spilling above and below.
 */
const PageShell = ({
  title,
  intro,
  gradient = "from-pink to-[#9C27B0]",
  art,
  artSide = "right",
  artBleed = false,
  children,
}) => {
  const artLeft = artSide === "left";

  const card = (
    <div
      data-hero-card
      className={
        art ? "relative z-[1] mx-4 lg:mx-0 lg:flex-[50%]" : "lg:flex-[50%]"
      }
    >
      <div
        data-aos={artLeft ? "fade-left" : "fade-right"}
        className={`box bg-[#F1F1F1] backdrop-blur-[1px] transition-all duration-300 hover:backdrop-blur-sm dark:bg-[#131313] dark:text-white ${
          art ? "px-8 py-7 lg:px-12 lg:py-14" : "px-8 py-10 md:px-12 md:py-14"
        }`}
      >
        <h1 className="mb-3 text-[34px] font-light">{title}</h1>
        <div className="h-[10px]">
          <Rainbow />
        </div>
        <p
          className={`mt-4 text-xl font-light leading-9 md:text-2xl md:leading-10 ${
            art ? "hidden lg:block" : ""
          }`}
        >
          {intro}
        </p>
      </div>
    </div>
  );

  if (!art) {
    return (
      <div className="flow-root min-h-page bg-[#EFEFEF] dark:bg-black">
        <div className="relative mb-10 ml-4 mt-20 flex">
          {card}
          <div className="hidden lg:inline lg:flex-[50%]" />
        </div>
        <div className={`h-[10px] bg-gradient-to-r ${gradient}`} />
        <div className="bg-[#F5F5F5] px-4 py-8 md:px-8 dark:bg-black">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="flow-root min-h-page overflow-clip bg-[#EFEFEF] dark:bg-black">
      <div
        data-hero
        className={`relative mb-10 mt-6 flex flex-col lg:mt-10 lg:items-center ${
          artLeft ? "lg:mr-4 lg:flex-row-reverse" : "lg:ml-4 lg:flex-row"
        }`}
      >
        {card}
        <div
          className={`relative -mt-10 h-[300px] sm:h-[440px] md:h-[500px] lg:mt-0 lg:h-auto lg:flex-[50%] ${
            artBleed
              ? "z-[2] lg:min-h-[380px]"
              : `overflow-hidden lg:min-h-[460px] ${
                  artLeft
                    ? "lg:[mask-image:linear-gradient(to_left,transparent,black_18%)]"
                    : "lg:[mask-image:linear-gradient(to_right,transparent,black_18%)]"
                }`
          }`}
        >
          {artBleed ? (
            // The hero is 380px tall (like Projects) but the art keeps its
            // 500px size, centred, spilling above and below the hero.
            <div className="absolute inset-x-0 top-1/2 h-full -translate-y-1/2 lg:h-[500px]">
              {art}
            </div>
          ) : (
            art
          )}
        </div>
      </div>

      {/* above the hero art, so art spilling below the hero tucks under it */}
      <div className={`relative z-[3] h-[10px] bg-gradient-to-r ${gradient}`} />
      <div className="relative z-[3] bg-[#F5F5F5] px-4 py-8 md:px-8 dark:bg-black">
        {children}
      </div>
    </div>
  );
};

export default PageShell;
