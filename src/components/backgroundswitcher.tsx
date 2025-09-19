"use client";

import { useState, useEffect } from "react";

const backgrounds = [
  {
    //red
    gradient: "from-[#eca5ae] to-white",
    image: "/homescreen/4ward27img1-removebg-preview.png",
    color: "#ff0020",
  },
  {
    //green
    gradient: "from-[#c6f3b7] to-white",
    image: "/homescreen/4ward27img2-removebg-preview.png",
    color: "#115c00",
  },
  {
    //pink
    gradient: "from-[#fddef4] to-white",
    image: "/homescreen/4ward27img3-removebg-preview.png",
    color: "#da04c1",
  },
  {
    //blue
    gradient: "from-[#dee7fd] to-white",
    image: "/homescreen/4ward27img4-removebg-preview.png",
    color: "#04277b",
  },
];

export default function BackgroundSwitcher({
  children,
}: {
  children: React.ReactNode;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % backgrounds.length);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const current = backgrounds[index];

  return (
    <div
      className={`min-h-screen flex flex-row items-center justify-center p-16 transition-all duration-1000 bg-gradient-to-r ${current.gradient}`}
    >
      {/*Left side Buttons to other pages*/}
      <div>{children}</div>

      {/*Right side Image*/}
      <div className = "w-[500px] h-[500px]">
        <img
          src={current.image}
          alt="BackgroundImage"
          className="object-contain"
        />
      </div>
    </div>
  );
}
