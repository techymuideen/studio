/** A rounded filter button. */
const Chip = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`rounded-full px-4 py-1 text-sm font-medium transition-all duration-150 ${
      active
        ? "bg-lightpink text-pink shadow-activedenum dark:bg-lightpink-dark dark:!shadow-round-deneum-dark"
        : "bg-ash text-gray-800 shadow-neum hover:bg-darkash dark:bg-black dark:text-white dark:shadow-neum-dark dark:hover:bg-neum-bg-dark"
    }`}
  >
    {children}
  </button>
);

export default Chip;
