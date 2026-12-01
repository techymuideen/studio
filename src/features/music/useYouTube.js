import { useCallback, useEffect, useRef, useState } from "react";

/**
 * In-page YouTube playback for the Music page, using YouTube's IFrame Player
 * API (https://developers.google.com/youtube/iframe_api_reference).
 *
 * The player is a real, visible YouTube embed (YouTube's rules don't allow a
 * hidden player); our own buttons drive it.
 */

let apiPromise;
/** Loads YouTube's player script once and resolves with window.YT. */
function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  apiPromise ??= new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    document.head.append(script);
  });
  return apiPromise;
}

/**
 * The video ID from a YouTube or YouTube Music link, or null.
 * Handles music.youtube.com/watch?v=…, youtube.com/watch?v=…, youtu.be/…,
 * and /embed/, /shorts/, /live/ links. Other links (like a search) give null.
 */
export function youtubeId(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return u.pathname.slice(1, 12) || null;
    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "music.youtube.com"
    ) {
      const v = u.searchParams.get("v");
      if (v) return v;
      const match = u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{11})/);
      return match ? match[1] : null;
    }
  } catch {
    // not a URL
  }
  return null;
}

/** YouTube error codes that mean "this video can't be played on this site / at all". */
const BLOCKED = new Set([2, 5, 100, 101, 150]);

/**
 * Drives a YouTube player mounted inside `containerRef` (which must stay in
 * the DOM). Pass the current video ID (or null). Returns the player state and
 * controls.
 */
export function useYouTube(containerRef, videoId, { onEnded } = {}) {
  const player = useRef(null);
  const ready = useRef(false);
  const wantPlay = useRef(false);
  const ended = useRef(onEnded);
  ended.current = onEnded;
  const [state, setState] = useState({
    playing: false,
    time: 0,
    duration: 0,
    volume: 80,
    error: null,
  });

  // Create the player the first time there's something to play.
  useEffect(() => {
    if (!videoId || player.current || !containerRef.current) return undefined;
    let cancelled = false;
    // YouTube replaces the element it's given, so give it one React doesn't own.
    const mount = document.createElement("div");
    containerRef.current.append(mount);

    loadYouTubeApi().then((YT) => {
      if (cancelled) return;
      player.current = new YT.Player(mount, {
        host: "https://www.youtube-nocookie.com",
        videoId,
        width: "100%",
        height: "100%",
        playerVars: { playsinline: 1, rel: 0 },
        events: {
          onReady: (event) => {
            ready.current = true;
            event.target.setVolume(80);
            setState((s) => ({
              ...s,
              duration: event.target.getDuration() || 0,
            }));
            if (wantPlay.current) event.target.playVideo();
          },
          onStateChange: (event) => {
            const S = YT.PlayerState;
            if (event.data === S.PLAYING) {
              setState((s) => ({
                ...s,
                playing: true,
                error: null,
                duration: event.target.getDuration() || s.duration,
              }));
            } else if (event.data === S.PAUSED || event.data === S.CUED) {
              setState((s) => ({ ...s, playing: false }));
            } else if (event.data === S.ENDED) {
              setState((s) => ({ ...s, playing: false }));
              ended.current?.();
            }
          },
          onError: (event) => {
            wantPlay.current = false;
            setState((s) => ({
              ...s,
              playing: false,
              error: BLOCKED.has(event.data) ? "blocked" : "failed",
            }));
          },
        },
      });
    });

    return () => {
      cancelled = true;
    };
  }, [videoId, containerRef]);

  // Destroy the player when the page goes away.
  useEffect(
    () => () => {
      player.current?.destroy?.();
      player.current = null;
      ready.current = false;
    },
    [],
  );

  // Switch videos when the track changes: keep playing if we were playing.
  const loaded = useRef(videoId);
  useEffect(() => {
    if (loaded.current === videoId) return;
    loaded.current = videoId;
    setState((s) => ({
      ...s,
      time: 0,
      duration: 0,
      error: null,
      playing: false,
    }));
    const p = player.current;
    if (!p || !ready.current) return;
    if (!videoId) {
      p.pauseVideo();
      wantPlay.current = false;
    } else if (wantPlay.current) {
      p.loadVideoById(videoId);
    } else {
      p.cueVideoById(videoId);
    }
  }, [videoId]);

  // Keep the clock moving while playing.
  useEffect(() => {
    if (!state.playing) return undefined;
    const timer = setInterval(() => {
      const p = player.current;
      if (p?.getCurrentTime)
        setState((s) => ({
          ...s,
          time: p.getCurrentTime(),
          duration: p.getDuration() || s.duration,
        }));
    }, 400);
    return () => clearInterval(timer);
  }, [state.playing]);

  const play = useCallback(() => {
    wantPlay.current = true;
    if (ready.current) player.current.playVideo();
  }, []);
  const pause = useCallback(() => {
    wantPlay.current = false;
    if (ready.current) player.current.pauseVideo();
  }, []);
  /** Ask for the next track change to start playing (e.g. a card's Play). */
  const playNext = useCallback(() => {
    wantPlay.current = true;
  }, []);
  const seek = useCallback((seconds) => {
    if (!ready.current) return;
    player.current.seekTo(seconds, true);
    setState((s) => ({ ...s, time: seconds }));
  }, []);
  const setVolume = useCallback((volume) => {
    if (ready.current) player.current.setVolume(volume);
    setState((s) => ({ ...s, volume }));
  }, []);

  return { ...state, play, pause, playNext, seek, setVolume };
}
