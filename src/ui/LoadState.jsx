/** Loader, empty message, and the "offline copy" note used by data pages. */

export const Loading = () => (
  <div className="flex flex-col items-center justify-center py-20 text-[rgba(0,0,0,.6)] dark:text-[rgba(255,255,255,.7)]">
    <div className="loader mb-4" />
    Loading…
  </div>
);

export const Empty = ({ children }) => (
  <div className="box rounded-md bg-[#fff] py-16 text-center text-xl font-light text-[#9e9e9e] dark:bg-[#1E1E1E]">
    {children}
  </div>
);

export const OfflineNote = ({ show }) =>
  show ? (
    <p className="mb-4 text-xs text-[rgba(0,0,0,.5)] dark:text-[rgba(255,255,255,.5)]">
      Showing a saved copy: the live server couldn’t be reached.
    </p>
  ) : null;
