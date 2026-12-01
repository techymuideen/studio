import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import ThemeContext from "../../../store/theme-context";
import Footer from "../../ui/Footer";
import { useApi } from "../../api/useApi";
import usePublishHeight from "../../ui/usePublishHeight";
import { load, save } from "../../utils/storage";
import { useYouTube, youtubeId } from "./useYouTube";

/*
 * Site-wide music: one playlist and one YouTube player for the whole site,
 * so a song keeps playing while you move between pages.
 *
 *  - MusicProvider (in AppLayout) holds the tracks, the current track and the
 *    player.
 *  - PageBottom is the bottom of every page: the music bar (fixed to the
 *    bottom of the screen, with the colour changer and a close button) or,
 *    once closed, the normal footer, whose "Music Player" reopens it.
 *  - PlayerAnchor marks where the video should sit on the Music page (the
 *    vinyl's spot).
 *
 * A YouTube player restarts if it's moved in the DOM, so it never moves: it
 * lives in one fixed element that is *positioned* over the PlayerAnchor when
 * one is on screen, or as a small tile above the bar otherwise. YouTube's rules
 * want it visible (at least 200x200) while playing; it's hidden when paused,
 * and on other pages it's hidden while playing too (SHOW_TILE_OFF_MUSIC_PAGE).
 */

const MusicContext = createContext(null);

/** The shared playlist and player: tracks, selected track, controls. */
export const useMusic = () => useContext(MusicContext);

const siteName = (url) =>
  url?.includes("music.youtube.com") ? "YouTube Music" : "YouTube";

/** Where "listen" goes when a track can't play here. */
export const listenLink = (track) => {
  if (youtubeId(track.youtubeUrl))
    return { href: track.youtubeUrl, where: siteName(track.youtubeUrl) };
  if (track.spotifyUrl) return { href: track.spotifyUrl, where: "Spotify" };
  const search = encodeURIComponent(`${track.title} ${track.artist}`);
  return {
    href:
      track.youtubeUrl ||
      `https://www.youtube.com/results?search_query=${search}`,
    where: "YouTube",
  };
};

export { siteName };

/** What the music player remembers between visits (in localStorage). */
const MUSIC_KEY = "studio-music";
/** A track's lasting identity (ids can change if the list is reordered). */
const trackKey = (track) => track?.youtubeUrl || track?.title || null;

export function MusicProvider({ children }) {
  const { data, loading, offline } = useApi("/tracks");
  const tracks = useMemo(() => data ?? [], [data]);
  const [saved] = useState(() => load(MUSIC_KEY, {}));
  const findSaved = (list) =>
    list.find((track) => trackKey(track) === saved.track)?._id ?? null;
  const [mood, setMood] = useState(saved.mood ?? "");
  // With the bundled content the tracks are here on the first render, so the
  // remembered song is picked straight away; from the API, once it answers.
  const [selectedId, setSelectedId] = useState(() => findSaved(tracks));
  const [restored, setRestored] = useState(() => tracks.length > 0);
  const [anchor, setAnchor] = useState(null);
  const [barOpen, setBarOpen] = useState(saved.barOpen ?? true);

  useEffect(() => {
    if (restored || !tracks.length) return;
    setSelectedId(findSaved(tracks));
    setRestored(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tracks, restored]);

  const shown = mood ? tracks.filter((track) => track.mood === mood) : tracks;
  const selected =
    shown.find((track) => track._id === selectedId) ?? shown[0] ?? null;
  const index = Math.max(0, shown.indexOf(selected));
  const step = (by) => {
    if (shown.length)
      setSelectedId(shown[(index + by + shown.length) % shown.length]._id);
  };

  const videoId = youtubeId(selected?.youtubeUrl);
  const host = useRef(null);
  const savedTrack = tracks.find((track) => trackKey(track) === saved.track);
  const player = useYouTube(host, videoId, {
    onEnded: () => step(1),
    // Resume where the visitor stopped (the song waits for them to press play).
    startAt:
      savedTrack && youtubeId(savedTrack.youtubeUrl) === videoId
        ? saved.time ?? 0
        : 0,
    initialVolume: saved.volume ?? 80,
  });

  // Remember the song, the spot in it (to the second), volume, mood, and bar.
  const key = trackKey(selected);
  const second = Math.floor(player.time);
  useEffect(() => {
    // Don't save over the remembered song before it has been restored.
    if (!key || !restored) return;
    save(MUSIC_KEY, {
      track: key,
      time: second,
      volume: player.volume,
      mood,
      barOpen,
    });
  }, [key, second, player.volume, mood, barOpen, restored]);
  const playable = Boolean(videoId) && !player.error;

  /** Make a track current and start it. */
  const playTrack = (track) => {
    player.playNext();
    if (track._id === selected?._id && playable) player.play();
    setSelectedId(track._id);
  };

  const value = {
    tracks,
    loading: loading && !data,
    offline,
    mood,
    setMood,
    shown,
    selected,
    index,
    step,
    playTrack,
    player,
    playable,
    setAnchor,
    barOpen,
    setBarOpen,
  };

  return (
    <MusicContext.Provider value={value}>
      {children}
      <PlayerHost
        hostRef={host}
        anchor={anchor}
        visible={player.playing && playable}
      />
    </MusicContext.Provider>
  );
}

/** Marks where the video sits on a page (sized by its parent). */
export function PlayerAnchor({ className = "absolute inset-0" }) {
  const { setAnchor } = useMusic();
  return <div ref={setAnchor} className={className} aria-hidden="true" />;
}

const TILE = 200;
/**
 * Show the video as a tile in the corner on pages other than Music while a
 * song plays. Off by choice: the music keeps playing with the video hidden.
 * Note that YouTube's embed rules ask for the player to stay visible (at least
 * 200x200) while playing; set this to true to follow them.
 */
const SHOW_TILE_OFF_MUSIC_PAGE = false;
const GAP = 16;
const cssPx = (name) =>
  parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(name),
  ) || 0;

/**
 * The one YouTube player, in a fixed box that follows the PlayerAnchor while
 * it's on screen, else sits as a tile above the bottom bar.
 */
function PlayerHost({ hostRef, anchor, visible }) {
  const box = useRef(null);

  useEffect(() => {
    let frame;
    const place = () => {
      const el = box.current;
      if (el) {
        const top = cssPx("--header-h");
        const bottom = window.innerHeight - cssPx("--player-h");
        const r = anchor?.getBoundingClientRect();
        const anchored =
          r &&
          r.width > 0 &&
          r.top > top - r.height / 3 &&
          r.bottom < bottom + r.height / 3;
        const s = el.style;
        // away from the Music page's video spot, the tile can be hidden
        const hide = !anchored && !SHOW_TILE_OFF_MUSIC_PAGE;
        s.opacity = hide ? "0" : "";
        s.pointerEvents = hide ? "none" : "";
        if (anchored) {
          s.left = `${r.left}px`;
          s.top = `${r.top}px`;
          s.width = `${r.width}px`;
          s.height = `${r.height}px`;
        } else {
          s.left = `${window.innerWidth - TILE - GAP}px`;
          s.top = `${bottom - TILE - GAP}px`;
          s.width = `${TILE}px`;
          s.height = `${TILE}px`;
        }
      }
      frame = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(frame);
  }, [anchor]);

  return (
    <div
      ref={box}
      aria-hidden={!visible}
      className={`fixed z-[21] overflow-hidden rounded-3xl bg-black shadow-[0_20px_50px_rgba(10,0,40,0.55)] ring-4 ring-pink transition-opacity duration-500 ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      style={{ left: -9999, top: 0, width: TILE, height: TILE }}
    >
      <div
        ref={hostRef}
        className="h-full w-full [&>iframe]:h-full [&>iframe]:w-full"
      />
    </div>
  );
}

const Icon = ({ d, size = 22 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);
export const ICONS = {
  prev: "M6 6h2v12H6zm3.5 6 8.5 6V6z",
  next: "M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z",
  play: "M8 5v14l11-7z",
  pause: "M6 19h4V5H6v14zm8-14v14h4V5h-4z",
  volume:
    "M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z",
};

export const clock = (seconds) => {
  const s = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** The bottom of every page: the music bar while open, else the footer. */
export function PageBottom() {
  const music = useMusic();
  return music?.barOpen && music.selected ? <MusicBar /> : <Footer />;
}

const PALETTE =
  "M12 3a9 9 0 0 0 0 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8Zm-5.5 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm3 4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z";
const CLOSE = "M7 10l5 5 5-5z";

/** The music bar fixed to the bottom of the screen (replaces the footer). */
function MusicBar() {
  const music = useMusic();
  const theme = useContext(ThemeContext);
  const bar = useRef(null);
  // Publish the bar's height so pages leave room for it (.min-h-page).
  usePublishHeight(bar, "--player-h");

  const track = music.selected;
  const { player, playable } = music;
  const listen = track && listenLink(track);
  const fill = player?.duration ? (player.time / player.duration) * 100 : 0;

  return (
    <div ref={bar} className="sticky bottom-0 z-20">
      {track && (
        <div className="relative border-t border-black/5 bg-ash/95 text-light-black backdrop-blur-md dark:border-white/10 dark:bg-[#0d0b16]/95 dark:text-white">
          {/* progress line along the top edge; drag or click to seek */}
          {playable ? (
            <input
              type="range"
              min="0"
              max={Math.max(1, Math.floor(player.duration))}
              step="1"
              value={Math.floor(player.time)}
              onChange={(event) => player.seek(Number(event.target.value))}
              aria-label="Seek"
              className="music-range music-line absolute inset-x-0 -top-[3px] w-full"
              style={{ "--fill": `${fill}%` }}
            />
          ) : (
            <div className="absolute inset-x-0 top-0 h-[3px] bg-pink/30" />
          )}

          <div className="flex items-center gap-3 px-4 py-2 md:gap-6 md:px-6">
            <Link
              to="/music"
              className="flex min-w-0 flex-1 items-center gap-3"
              title="Open the Music page"
            >
              {/* The cover spins inside a clipping frame: a spinning square's
                  corners would otherwise poke past the bottom of the page and
                  make the scrollbar flicker. */}
              <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-pink">
                <span
                  className="music-spin block h-full w-full bg-cover bg-center"
                  style={{
                    backgroundImage: track.coverImage
                      ? `url(${track.coverImage})`
                      : undefined,
                    backgroundColor: "#2a1d6e",
                    animationPlayState: player.playing ? "running" : "paused",
                  }}
                />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">
                  {track.title}
                </span>
                <span className="block truncate text-xs opacity-70">
                  {track.artist}
                </span>
              </span>
            </Link>

            <div className="flex items-center gap-2 md:gap-4">
              <button
                type="button"
                onClick={() => music.step(-1)}
                aria-label="Previous track"
                title="Previous track"
                className="rounded-full p-1 opacity-80 hover:opacity-100"
              >
                <Icon d={ICONS.prev} />
              </button>
              {playable ? (
                <button
                  type="button"
                  onClick={player.playing ? player.pause : player.play}
                  aria-label={
                    player.playing
                      ? `Pause ${track.title}`
                      : `Play ${track.title}`
                  }
                  title={player.playing ? "Pause" : "Play"}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-pink text-white shadow-md hover:scale-105"
                >
                  <Icon d={player.playing ? ICONS.pause : ICONS.play} />
                </button>
              ) : (
                <a
                  href={listen.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Listen to ${track.title} on ${listen.where}`}
                  title={`Listen on ${listen.where}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-pink text-white shadow-md hover:scale-105"
                >
                  <Icon d={ICONS.play} />
                </a>
              )}
              <button
                type="button"
                onClick={() => music.step(1)}
                aria-label="Next track"
                title="Next track"
                className="rounded-full p-1 opacity-80 hover:opacity-100"
              >
                <Icon d={ICONS.next} />
              </button>
            </div>

            <div className="flex flex-1 items-center justify-end gap-2 text-xs md:gap-4">
              {playable && (
                <span className="hidden items-center gap-4 md:flex">
                  <span className="tabular-nums opacity-70">
                    {clock(player.time)} / {clock(player.duration)}
                  </span>
                  <span className="flex items-center gap-2 opacity-80">
                    <Icon d={ICONS.volume} size={18} />
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={player.volume}
                      onChange={(event) =>
                        player.setVolume(Number(event.target.value))
                      }
                      aria-label="Volume"
                      className="music-range w-20"
                      style={{ "--fill": `${player.volume}%` }}
                    />
                  </span>
                </span>
              )}
              <button
                type="button"
                data-palette-toggle
                onClick={theme.onTogglePalette}
                aria-label="Change accent colour"
                title="Change accent colour"
                className="rounded-full p-1.5 opacity-80 hover:opacity-100"
              >
                <Icon d={PALETTE} />
              </button>
              <button
                type="button"
                onClick={() => music.setBarOpen(false)}
                aria-label="Hide the music player"
                title="Hide the music player"
                className="rounded-full p-1 opacity-80 hover:opacity-100"
              >
                <Icon d={CLOSE} size={26} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
