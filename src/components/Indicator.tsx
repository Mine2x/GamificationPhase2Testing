"use client";

import { useState, useRef, useEffect } from "react";
import { MapPin } from "lucide-react";
import { Button } from "./ui/button";
import { getItemWithExpiry, setItemWithExpiry } from "@/lib/utils";

interface IndicatorProps {
  environment: string;
  notification: string;
}

export function Indicator({ environment, notification }: IndicatorProps) {
  const [isPopupVisible, setIsPopupVisible] = useState(false); // Start with false
  const [isInitialized, setIsInitialized] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize popup state on mount
  useEffect(() => {
    const storedVisibility = getItemWithExpiry("indicatorPopupVisible");
    const hasVisitedBefore = getItemWithExpiry("indicatorHasVisited");

    if (!hasVisitedBefore) {
      // First time visitor - show popup and mark as visited
      setIsPopupVisible(true);
      setItemWithExpiry("indicatorHasVisited", "true", 1000 * 60 * 60);
      setItemWithExpiry("indicatorPopupVisible", "true", 1000 * 60 * 60);
    } else {
      // Returning visitor - use stored preference
      setIsPopupVisible(storedVisibility === "true");
    }

    setIsInitialized(true);
  }, []);

  const togglePopup = () => {
    const newVisibility = !isPopupVisible;
    setIsPopupVisible(newVisibility);
    setItemWithExpiry(
      "indicatorPopupVisible",
      String(newVisibility),
      1000 * 60 * 60
    );
  };

  // Handle click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        isPopupVisible
      ) {
        setIsPopupVisible(false);
        setItemWithExpiry("indicatorPopupVisible", "false", 1000 * 60 * 60);
      }
    }

    if (isPopupVisible && isInitialized) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isPopupVisible, isInitialized]);

  // Don't render until initialized to prevent flash
  if (!isInitialized) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button className="flex items-center justify-center bg-slate-900/90 text-white rounded-full w-10 h-10 shadow-md">
          <MapPin size={20} />
          {notification && (
            <div className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold animate-pulse">
              !
            </div>
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50" ref={containerRef}>
      {isPopupVisible && (
        <div className="absolute bottom-0 right-0 mr-12 bg-slate-900 text-white p-3 rounded-md shadow-lg animate-in fade-in slide-in-from-top-2 duration-200 w-96">
          <div className="flex items-center whitespace-nowrap">
            <span className="text-gray-300">Environment:</span>
            <span className="font-bold ml-2 text-emerald-400">
              {environment}
            </span>
          </div>
          {notification && (
            <>
              <div className="border-t border-gray-700 my-2"></div>
              <div className="break-words">
                <span className="text-gray-300">System notification:</span>
                <p className="mt-1">{notification}</p>
              </div>
            </>
          )}
        </div>
      )}

      <Button
        onClick={togglePopup}
        className="relative flex items-center justify-center hover:cursor-pointer bg-slate-900/90 hover:bg-slate-900 text-white rounded-full w-10 h-10 shadow-md transition-all duration-200 hover:scale-105"
      >
        <MapPin size={20} />
        {notification && (
          <div className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold animate-pulse">
            !
          </div>
        )}
      </Button>
    </div>
  );
}
