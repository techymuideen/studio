import { useState } from "react";
import { useApi } from "../../api/useApi";
import PageShell from "../../ui/PageShell";
import LibraryIllustration from "../../ui/LibraryIllustration";
import TabStrip from "../../ui/TabStrip";
import Svg from "../../ui/Svg";
import { Empty, Loading, OfflineNote } from "../../ui/LoadState";

const SHELVES = [
  { id: "", label: "All" },
  { id: "reading", label: "Reading now" },
  { id: "read", label: "Finished" },
  { id: "want-to-read", label: "Up next" },
];

const SHELF_BADGE = {
  reading: "bg-[#2196F322] text-[#1976D2]",
  read: "bg-[#4CAF5022] text-[#388E3C]",
  "want-to-read": "bg-[#9C27B022] text-[#9C27B0]",
};

const initials = (title) =>
  title
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

const BookCover = ({ book }) => {
  const [failed, setFailed] = useState(false);
  const src =
    book.coverImage ||
    (book.isbn && `https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg?default=false`);

  if (!src || failed) {
    return (
      <div className="flex h-36 w-24 shrink-0 items-center justify-center rounded bg-gradient-to-br from-[#2196F3] to-[#9C27B0] text-2xl font-black text-[#fff] shadow-box">
        {initials(book.title)}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={`Cover of ${book.title}`}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-36 w-24 shrink-0 rounded object-cover shadow-box"
    />
  );
};

const Stars = ({ rating }) => (
  <span className="text-[#FFB300]" aria-label={`${rating} out of 5`}>
    {"★".repeat(rating)}
    <span className="text-darkash dark:text-neum-bg-dark">{"★".repeat(5 - rating)}</span>
  </span>
);

const BookCard = ({ book }) => {
  const shelf = SHELVES.find((s) => s.id === book.shelf);
  return (
    <div
      data-aos="fade-up"
      className="box flex gap-5 rounded-md bg-[#fff] p-5 dark:bg-[#1E1E1E]"
    >
      <BookCover book={book} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span
          className={`mb-2 self-start rounded-full px-3 py-0.5 text-xs font-medium ${SHELF_BADGE[book.shelf]}`}
        >
          {shelf?.label}
        </span>
        <h3 className="text-xl font-normal text-light-black dark:text-[#fff]">{book.title}</h3>
        <p className="text-sm text-[rgba(0,0,0,.6)] dark:text-[rgba(255,255,255,.7)]">
          {book.author}
        </p>
        {book.rating ? (
          <div className="mt-1">
            <Stars rating={book.rating} />
          </div>
        ) : null}
        {book.note && (
          <p className="mt-2 text-sm italic text-[rgba(0,0,0,.7)] dark:text-[rgba(255,255,255,.75)]">
            “{book.note}”
          </p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-3 text-xs font-medium text-pink">
          {book.tags?.map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
          {book.link && (
            <a
              href={book.link}
              target="_blank"
              rel="noreferrer"
              className="ml-auto inline-flex items-center gap-1 text-[#2196F3] hover:underline"
            >
              <Svg name="launch" size={16} /> More
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

const Library = () => {
  const [shelf, setShelf] = useState("");
  const { data, loading, offline } = useApi("/books");
  const books = data ?? [];
  const shown = shelf ? books.filter((book) => book.shelf === shelf) : books;

  return (
    <PageShell
      title="Library"
      intro="Books that shaped how I write code and think about building things, plus what I'm reading next."
      gradient="from-[#2196F3] to-[#9C27B0]"
      art={<LibraryIllustration className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" />}
      artBleed
    >
      <div className="mx-auto max-w-[1100px]">
        <TabStrip activeKey={shelf} className="mb-8">
          <div className="flex min-w-full" role="tablist">
          {SHELVES.map(({ id, label }) => {
            const count = id ? books.filter((book) => book.shelf === id).length : books.length;
            const active = shelf === id;
            return (
              <button
                key={id || "all"}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setShelf(id)}
                className={`flex-1 shrink-0 whitespace-nowrap px-5 py-3 text-center text-sm font-medium uppercase md:text-base ${
                  active
                    ? "border-b-4 border-pink bg-[#fff] text-pink hover:bg-lightpink dark:bg-neum-bg-dark hover:dark:bg-lightpink-dark"
                    : "bg-[#fff] hover:bg-ash dark:bg-neum-bg-dark dark:text-ash dark:hover:bg-[rgb(45,45,45)]"
                }`}
              >
                {label} <span className="opacity-60">({count})</span>
              </button>
            );
          })}
          </div>
        </TabStrip>

        <OfflineNote show={offline} />

        {loading && !data ? (
          <Loading />
        ) : shown.length ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {shown.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        ) : (
          <Empty>Nothing on this shelf yet.</Empty>
        )}
      </div>
    </PageShell>
  );
};

export default Library;
