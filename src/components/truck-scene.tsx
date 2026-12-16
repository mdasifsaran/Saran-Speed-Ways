"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, ArrowUpRight } from "lucide-react";

/** Self-hosted licensed footage. This is illustrative stock, not a fleet claim. */
export function TruckScene({ cinematic = false }: { cinematic?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    const sync = () => {
      if (
        !visible ||
        document.hidden ||
        reduced.matches ||
        userPaused.current
      ) {
        video.pause();
      } else {
        void video.play().catch(() => {
          /* The play control remains available when autoplay is blocked. */
        });
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.15 },
    );
    observer.observe(video);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, []);
  async function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) {
      userPaused.current = true;
      video.pause();
    } else {
      userPaused.current = false;
      try {
        await video.play();
      } catch {
        setFailed(true);
      }
    }
  }
  return (
    <section
      className={`truck-scene real-truck-scene${cinematic ? " cinematic-truck" : ""}`}
      data-playing={playing}
      aria-label="Real truck driving footage"
    >
      <div className="real-truck-frame">
        <video
          ref={videoRef}
          className="real-truck-video"
          width={cinematic ? "1920" : "1280"}
          height={cinematic ? "1080" : "720"}
          src={
            cinematic
              ? "/media/truck-driving-hd.mp4"
              : "/media/truck-driving.mp4"
          }
          poster={
            cinematic
              ? "/media/truck-driving-hd-poster.jpg"
              : "/media/truck-driving-poster.jpg"
          }
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="A red semi-truck with a white trailer driving towards the camera"
          onPlay={() => {
            setPlaying(true);
            setFailed(false);
          }}
          onPause={() => setPlaying(false)}
          onError={() => {
            setFailed(true);
            setPlaying(false);
          }}
        >
          Your browser does not support video. A photograph of the truck is
          shown instead.
        </video>
        <div className="scene-tag">
          <span className="status-dot" /> BUILT TO KEEP YOU MOVING{" "}
          <ArrowUpRight size={14} />
        </div>
        <div className="real-truck-caption">
          <span>THE ROAD AHEAD</span>
          <strong>
            Real journeys.
            <br />
            Every day.
          </strong>
        </div>
      </div>
      <div className="scene-footer">
        <span>
          <strong>
            {cinematic ? "ROAD TRANSPORT · IN MOTION" : "From your doorstep."}
          </strong>
          <br />
          {cinematic
            ? "From pickup to your next destination."
            : "To your next destination."}
        </span>
        <div className="truck-playback">
          <span>
            {failed
              ? "Photo preview"
              : playing
                ? "ON THE MOVE"
                : "READY TO MOVE"}
          </span>
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={playing ? "Pause truck video" : "Play truck video"}
            aria-pressed={!playing}
          >
            {playing ? <Pause size={17} /> : <Play size={17} />}
          </button>
        </div>
      </div>
      {failed && (
        <span className="muted" role="status">
          Video is unavailable. The truck photograph is shown.
        </span>
      )}
    </section>
  );
}
