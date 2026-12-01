import { useContext } from "react";
import ThemeContext from "../../../store/theme-context";
import TabStrip from "../../ui/TabStrip";
import Svg from "../../ui/Svg";
import { Empty, Loading, OfflineNote } from "../../ui/LoadState";
import nightCity from "../../assets/neoncitydark.gif";
import dayCity from "../../assets/neoncityday.gif";
import { youtubeId } from "./useYouTube";
import {
  ICONS,
  PlayerAnchor,
  clock,
  listenLink,
  siteName,
  useMusic,
} from "./MusicPlayer";

/*
 * Music: an animated pixel city (night in dark mode, day in light mode)
 * covering the whole page, with the player in the middle (a spinning vinyl for
 * the current track, a "Playlists" panel to filter by mood) and a scrolling
 * row of track cards with CDs along the bottom.
 *
 * Playback is site-wide (MusicPlayer.jsx): this page and the bottom music bar
 * drive the same player, so a song keeps playing on other pages. While a
 * YouTube track plays, its video shows in the vinyl's spot (PlayerAnchor).
 * Tracks without a YouTube link open on Spotify or YouTube instead, and a
 * Spotify link also gets Spotify's own player.
 */

const MOOD_COLORS = [
  "#2196F3",
  "#4CAF50",
  "#FFB300",
  "#E91E63",
  "#9C27B0",
  "#FF0000",
];

const moodColor = (mood = "") =>
  MOOD_COLORS[
    [...mood].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) %
      MOOD_COLORS.length
  ];

/** https://open.spotify.com/track/<id>?si=… → embeddable player URL */
const spotifyEmbed = (url) => {
  const match = url?.match(
    /open\.spotify\.com\/(track|album|playlist)\/([A-Za-z0-9]+)/,
  );
  return match && `https://open.spotify.com/embed/${match[1]}/${match[2]}`;
};

/**
 * A vinyl record with the track's label in the middle; spins while playing.
 * It spins inside a clipping frame so its corners never stick out (which made
 * the page's scrollbar flicker).
 */
const Vinyl = ({ track, spinning }) => {
  const color = moodColor(track.mood);
  return (
    <div className="overflow-hidden rounded-full shadow-[0_20px_50px_rgba(10,0,40,0.55)]">
      <div
        style={{ animationPlayState: spinning ? "running" : "paused" }}
        className="music-spin relative aspect-square w-full rounded-full"
      >
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "repeating-radial-gradient(circle, #17112f 0 1.5px, #0b0820 1.5px 3.5px)",
            boxShadow: "inset 0 0 0 3px rgb(var(--accent))",
          }}
        />
        <div
          className="absolute inset-0 rounded-full opacity-60"
          style={{
            background:
              "conic-gradient(from 20deg, transparent 0 40deg, rgba(255,255,255,.22) 55deg, transparent 75deg 220deg, rgba(255,255,255,.14) 235deg, transparent 255deg)",
          }}
        />
        <div
          className="absolute inset-[30%] flex items-center justify-center overflow-hidden rounded-full"
          style={{
            background: track.coverImage
              ? `center/cover url(${track.coverImage})`
              : `linear-gradient(135deg, ${color}, #2a1d6e)`,
          }}
        >
          {!track.coverImage && <Svg name="music" color="#fff" size="42%" />}
        </div>
        <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0b0820] ring-2 ring-white/60" />
      </div>
    </div>
  );
};

const RAINBOW_DISC =
  "conic-gradient(from 0deg, #e9e9f2, #bfefff, #ffd6f3, #fff6c4, #d4ffe9, #d9d0ff, #e9e9f2)";

/**
 * A disc for the track cards showing the song's cover (or a rainbow CD when
 * there's none), with a centre hole and a light shine; spins when `spinning`,
 * inside a clipping frame so it can't affect the page's size.
 */
const Cd = ({ cover, spinning }) => (
  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full shadow-md ring-2 ring-white/70">
    <div
      className={`relative h-full w-full rounded-full bg-cover bg-center ${
        spinning ? "music-spin" : ""
      }`}
      style={
        cover
          ? { backgroundImage: `url(${cover})` }
          : { background: RAINBOW_DISC }
      }
    >
      {cover && (
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "conic-gradient(from 30deg, transparent 0 40deg, rgba(255,255,255,.28) 55deg, transparent 75deg 220deg, rgba(255,255,255,.18) 235deg, transparent 255deg)",
          }}
        />
      )}
      <div
        className={`absolute rounded-full bg-[#f5f5f5] ring-1 ring-black/20 ${
          cover ? "inset-[40%]" : "inset-[34%]"
        }`}
      />
      <div className="absolute inset-[45%] rounded-full bg-[#9e9e9e]" />
    </div>
  </div>
);

const Equalizer = ({ color = "bg-pink", active = true }) => (
  <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
    {[0, 0.2, 0.4, 0.1].map((delay) => (
      <span
        key={delay}
        className={`music-eq w-[3px] rounded-full ${color}`}
        style={{
          animationDelay: `${delay}s`,
          animationPlayState: active ? "running" : "paused",
        }}
      />
    ))}
  </span>
);

const RoundButton = ({ label, onClick, children, big = false, href }) => {
  const cls = `flex items-center justify-center rounded-full transition-all ${
    big
      ? "h-16 w-16 bg-pink text-white shadow-[0_8px_24px_rgb(var(--accent)/0.5)] hover:scale-105"
      : "h-12 w-12 border border-current text-black/70 hover:bg-white/30 dark:text-white/80 dark:hover:bg-white/10"
  }`;
  return href ? (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      title={label}
      className={cls}
    >
      {children}
    </a>
  ) : (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cls}
    >
      {children}
    </button>
  );
};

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
const LIST =
  "M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18A3 3 0 0 0 16 14c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3V8h3V6h-5z";

const Hero = () => {
  const {
    selected: track,
    index,
    shown,
    step,
    player,
    playable,
    mood,
    setMood,
    tracks,
  } = useMusic();
  const listen = listenLink(track);
  const blocked = Boolean(youtubeId(track.youtubeUrl)) && !playable;
  const moods = [...new Set(tracks.map((t) => t.mood))].sort();
  const count = (name) =>
    name ? tracks.filter((t) => t.mood === name).length : tracks.length;

  return (
    <section
      className="relative flex flex-1 items-center"
      aria-label="Now playing"
    >
      <div className="relative mx-auto grid w-full max-w-[1100px] items-center gap-8 px-6 pb-8 pt-12 md:grid-cols-[220px_1fr] lg:grid-cols-[240px_1fr_200px]">
        {/* The vinyl; while a song plays the site-wide player shows its video
            in this same spot (PlayerAnchor) and the vinyl fades out. */}
        <div className="relative mx-auto w-52 md:w-full">
          <div
            className={`transition-opacity duration-500 ${
              player.playing ? "opacity-0" : "opacity-100"
            }`}
          >
            <Vinyl track={track} spinning={player.playing} />
          </div>
          <PlayerAnchor />
        </div>

        <div className="text-center text-light-black md:text-left dark:text-white">
          <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-pink md:justify-start">
            <Equalizer active={player.playing} />{" "}
            {player.playing
              ? "Now playing"
              : !playable
                ? "Selected track"
                : player.time > 1
                  ? "Paused"
                  : "Ready to play"}
          </p>
          <h1 className="mt-2 text-4xl font-light md:text-5xl">
            {track.title}
          </h1>
          <p className="mt-1 text-xl font-light opacity-80 md:text-2xl">
            {track.artist}
            {track.album && (
              <span className="opacity-70"> · {track.album}</span>
            )}
          </p>
          {track.note && (
            <p className="mt-3 text-sm italic opacity-80">“{track.note}”</p>
          )}

          <div className="mt-6 flex items-center justify-center gap-5 md:justify-start">
            <RoundButton label="Previous track" onClick={() => step(-1)}>
              <Icon d={ICONS.prev} />
            </RoundButton>
            {playable ? (
              <RoundButton
                big
                label={
                  player.playing
                    ? `Pause ${track.title}`
                    : `Play ${track.title}`
                }
                onClick={player.playing ? player.pause : player.play}
              >
                <Icon d={player.playing ? ICONS.pause : ICONS.play} size={30} />
              </RoundButton>
            ) : (
              <RoundButton
                big
                label={`Listen to ${track.title} on ${listen.where}`}
                href={listen.href}
              >
                <Icon d={ICONS.play} size={30} />
              </RoundButton>
            )}
            <RoundButton label="Next track" onClick={() => step(1)}>
              <Icon d={ICONS.next} />
            </RoundButton>
            <span className="ml-1 hidden text-sm opacity-70 sm:inline">
              {playable ? (
                <>
                  Plays here via{" "}
                  <a
                    href={track.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    {siteName(track.youtubeUrl)}
                  </a>
                </>
              ) : blocked ? (
                `Can't play here · opens on ${listen.where}`
              ) : (
                `Listen on ${listen.where}`
              )}
            </span>
          </div>

          {playable ? (
            <div className="mt-6 flex items-center gap-3 text-xs font-medium">
              <span className="w-9 text-right tabular-nums opacity-80">
                {clock(player.time)}
              </span>
              <input
                type="range"
                min="0"
                max={Math.max(1, Math.floor(player.duration))}
                step="1"
                value={Math.floor(player.time)}
                onChange={(event) => player.seek(Number(event.target.value))}
                aria-label="Seek"
                className="music-range flex-1"
                style={{
                  "--fill": `${
                    player.duration ? (player.time / player.duration) * 100 : 0
                  }%`,
                }}
              />
              <span className="w-9 tabular-nums opacity-80">
                {clock(player.duration)}
              </span>
              <span className="ml-2 hidden items-center gap-2 opacity-80 sm:flex">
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
            </div>
          ) : (
            <div className="mt-6 flex items-center gap-3 text-xs font-medium opacity-80">
              <span>
                {index + 1} / {shown.length}
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
                <div
                  className="h-full rounded-full bg-pink transition-all duration-500"
                  style={{ width: `${((index + 1) / shown.length) * 100}%` }}
                />
              </div>
              <span
                className="rounded-full px-2 py-0.5"
                style={{ color: "#fff", background: moodColor(track.mood) }}
              >
                {track.mood}
              </span>
            </div>
          )}
        </div>

        <nav
          aria-label="Playlists"
          className="hidden rounded-2xl border border-white/40 bg-white/55 p-4 text-light-black backdrop-blur-md lg:block dark:border-white/10 dark:bg-black/40 dark:text-white"
        >
          <p className="mb-2 flex items-center gap-2 text-lg font-medium">
            <Icon d={LIST} size={20} /> Playlists
          </p>
          <div className="mb-3 h-[3px] rounded-full bg-gradient-to-r from-pink to-[#9C27B0]" />
          {["", ...moods].map((name) => (
            <button
              key={name || "all"}
              type="button"
              onClick={() => setMood(name)}
              aria-pressed={mood === name}
              className={`mb-1 flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                mood === name
                  ? "bg-pink text-white"
                  : "hover:bg-black/5 dark:hover:bg-white/10"
              }`}
            >
              {name || "All tracks"}
              <span className="opacity-70">{count(name)}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
};

const TrackCard = ({ track, active, playing, onPlay }) => (
  <div
    role="tab"
    aria-selected={active}
    className={`flex w-[270px] shrink-0 items-center gap-4 rounded-2xl p-4 shadow-box transition-colors ${
      active
        ? "bg-pink text-white"
        : "bg-[#fff] text-light-black dark:bg-[#1E1E1E] dark:text-white"
    }`}
  >
    <Cd cover={track.coverImage} spinning={active && playing} />
    <div className="min-w-0 flex-1">
      <p className="truncate font-medium">{track.title}</p>
      <p
        className={`truncate text-sm ${
          active ? "text-white/80" : "opacity-60"
        }`}
      >
        {track.artist}
      </p>
      <button
        type="button"
        onClick={onPlay}
        className={`mt-2 flex items-center gap-1 rounded-md px-3 py-1 text-xs font-bold uppercase tracking-wide ${
          active
            ? "bg-white/20"
            : "bg-ash hover:bg-darkash dark:bg-black dark:hover:bg-neum-bg-dark"
        }`}
      >
        {active && playing ? (
          <>
            <Equalizer color="bg-white" /> Playing
          </>
        ) : active ? (
          <>
            Selected <Icon d={ICONS.play} size={14} />
          </>
        ) : (
          <>
            Play <Icon d={ICONS.play} size={14} />
          </>
        )}
      </button>
    </div>
  </div>
);

const Music = () => {
  const ctx = useContext(ThemeContext);
  const {
    tracks,
    loading,
    offline,
    shown,
    selected,
    mood,
    setMood,
    player,
    playTrack,
  } = useMusic();
  const moods = [...new Set(tracks.map((track) => track.mood))].sort();
  const embed =
    selected &&
    !youtubeId(selected.youtubeUrl) &&
    spotifyEmbed(selected.spotifyUrl);
  const overlay = ctx.darkTheme
    ? "linear-gradient(to bottom, rgba(8,4,24,.4), rgba(8,4,24,.92))"
    : "linear-gradient(to bottom, rgba(255,255,255,.4), rgba(245,245,245,.93))";

  if (loading || !selected) {
    return (
      <div className="min-h-page bg-[#F5F5F5] px-4 py-10 dark:bg-black">
        {loading ? <Loading /> : <Empty>No tracks yet.</Empty>}
      </div>
    );
  }

  return (
    // The animated city covers the whole page (at least the screen under the
    // header): player in the middle, track cards along the bottom.
    <div
      className="min-h-page relative flex flex-col overflow-hidden bg-cover bg-center"
      style={{
        backgroundImage: `${overlay}, url(${
          ctx.darkTheme ? nightCity : dayCity
        })`,
      }}
    >
      <Hero />

      <div className="relative z-[1] mx-auto w-full max-w-[1100px] px-4 pb-12 md:px-6">
        {/* moods as chips on small screens (the Playlists panel shows from lg up) */}
        <div className="mb-3 flex flex-wrap gap-2 lg:hidden">
          {["", ...moods].map((name) => (
            <button
              key={name || "all"}
              type="button"
              onClick={() => setMood(name)}
              aria-pressed={mood === name}
              className={`rounded-full px-3 py-1 text-sm font-medium shadow-box ${
                mood === name
                  ? "bg-pink text-white"
                  : "bg-[#fff] text-gray-800 dark:bg-[#1E1E1E] dark:text-white"
              }`}
            >
              {name || "All"}
            </button>
          ))}
        </div>

        <TabStrip
          activeKey={selected._id}
          plain
          gap="gap-5 px-1 py-3"
          className="-mx-1"
        >
          {shown.map((track) => (
            <TrackCard
              key={track._id}
              track={track}
              active={track._id === selected._id}
              playing={player.playing}
              onPlay={() => playTrack(track)}
            />
          ))}
        </TabStrip>

        <OfflineNote show={offline} />

        {embed && (
          <iframe
            key={embed}
            title={`${selected.title} on Spotify`}
            src={embed}
            className="mt-6 h-[152px] w-full rounded-xl border-0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[10px] bg-gradient-to-r from-[#4CAF50] to-[#2196F3]" />
    </div>
  );
};

export default Music;
