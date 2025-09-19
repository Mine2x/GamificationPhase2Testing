"use client";
import React, { useEffect, useState } from "react";

export const IdeaLogo = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const darkModeMediaQuery = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    const updateDarkMode = () => setIsDarkMode(darkModeMediaQuery.matches);

    updateDarkMode(); // Set initial value
    darkModeMediaQuery.addEventListener("change", updateDarkMode);

    return () => {
      darkModeMediaQuery.removeEventListener("change", updateDarkMode);
    };
  }, []);

  const logoSrc = isDarkMode
    ? "/ideaboard/idealogo.png"
    : "/ideaboard/idealogohmm.png";

  return (
    <div className="flex items-center justify-center">
      <img src={logoSrc} className="w-110" alt={`idea logo`} />
    </div>
  );
};
