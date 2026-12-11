
"use client";

import { useEffect, useState } from "react";

type VideoType = "mobile" | "desktop";

export default function HeroVideo() {
  const [videoType, setVideoType] = useState<VideoType | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");

    const updateVideo = () => {
      setVideoType(mediaQuery.matches ? "mobile" : "desktop");
    };

    updateVideo();

    mediaQuery.addEventListener("change", updateVideo);

    return () => {
      mediaQuery.removeEventListener("change", updateVideo);
    };
  }, []);

  const videoSrc =
    videoType === "mobile"
      ? "/videos/optimized/Hero-mobile.mp4"
      : "/videos/optimized/Hero-desktop.mp4";

  return (
    <video
      key={videoType ?? "loading"}
      className="absolute inset-0 h-full w-full object-cover object-top"
      autoPlay
      muted
      loop
      playsInline
      controls={false}
      disablePictureInPicture
      disableRemotePlayback
      preload="metadata"
      poster="/videos/optimized/Hero-poster.jpg"
      aria-hidden="true"
      tabIndex={-1}
    >
      {videoType && <source src={videoSrc} type="video/mp4" />}
    </video>
  );
}
