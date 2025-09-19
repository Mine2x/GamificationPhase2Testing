import { getIsAdmin, getRequiredSession } from "@/lib/session";
import Link from "next/link";
//import BackgroundSwitcher from "@/components/backgroundswitcher";
import {
  Award,
  GamepadIcon,
  LightbulbIcon,
  ShieldUser,
  ShoppingCartIcon,
  TrophyIcon,
  UserIcon,
  type LucideIcon,
} from "lucide-react";
import { getGameKeys } from "@/lib/serverUtils";
import { cn } from "@/lib/utils";
import ClientSignOut from "./auth/components/ClientSignOut";
import { getSystemConstants } from "@/lib/constants";

export default async function HomePage() {
  function HomeMenuOption({
    href,
    icon: Icon,
    label,
    visibleToUser,
  }: {
    href: string;
    icon: LucideIcon;
    label: string;
    visibleToUser: boolean;
  }) {
    return (
      <Link className={`${visibleToUser ? "block" : "hidden"}`} href={href}>
        <div className="relative flex flex-row space-x-4">
          <button
            className={cn(
              // --- BASE STYLES (for both states) ---
              "flex items-center rounded-full font-bold shrink min-w-0",
              // padding in viewport‑height units
              "px-[2vh] py-[1.5vh]",
              // gap between icon and label in vh
              "gap-[1.5vh]",
              // font‑size in vh
              "text-[2vh]",
              // smooth hover effect
              "transform transition-all duration-300 ease-in-out",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              // --- DEFAULT (non-highlighted) STYLES ---
              {
                "bg-white text-black shadow-md hover:bg-gray-100 hover:scale-105":
                  !highlighted || label != "Games",
              },

              // --- HIGHLIGHTED STYLES (applied conditionally) ---
              {
                // Tailwind classes for the gradient, text, and border
                "bg-[linear-gradient(to_right,_blue_0%,_blue_10%,_purple_20%,_red_30%,_red_50%,_red_70%,_purple_80%,_blue_90%,_blue_100%)] text-white border-4 border-yellow-400/80":
                  highlighted && label == "Games",

                // Custom CSS classes for the animations
                "highlighted-button": highlighted && label == "Games",
              }
            )}
            aria-label={label}
          >
            <Icon className="h-[3.5vh] w-[3.5vh]" />
            {label}
          </button>
          {highlighted && label == "Games" && (
            <button className="text-lg group relative top-0 right-0 w-8 h-8 bg-white rounded-full flex items-center justify-center text-white -translate-y-1/4 -translate-x-8">
              💎
              <div
                className="absolute invisible group-hover:visible bg-gray-800 text-white text-sm px-2 py-1 rounded
                       left-full top-1/2 -translate-y-1/2 translate-x-1 w-max"
              >
                {keyString}
              </div>
            </button>
          )}
        </div>
      </Link>
    );
  }

  const session = await getRequiredSession();
  const { spinKeys, treasureKeys } = await getGameKeys(); // use cached data

  const highlighted = spinKeys > 0 || treasureKeys > 0;
  const keyString: string =
    "You have " +
    (spinKeys > 0 ? spinKeys + " Spin Key" + (spinKeys > 1 ? "s" : "") : "") +
    (spinKeys > 0 && treasureKeys > 0 ? " and " : "") +
    (treasureKeys > 0
      ? treasureKeys + " Treasure Key" + (treasureKeys > 1 ? "s" : "")
      : "");

  const HomeMenuOptions = [
    {
      href: "/leaderboard",
      icon: TrophyIcon,
      label: "Leaderboard",
      visibleToUser: true,
    },
    {
      href: "/marketplace",
      icon: ShoppingCartIcon,
      label: "Marketplace",
      visibleToUser: true,
    },
    {
      href: "/ideaboard",
      icon: LightbulbIcon,
      label: "IdeaBoard",
      visibleToUser: true,
    },
    {
      href: "/kudosboard",
      icon: Award,
      label: "KudosBoard",
      visibleToUser: true,
    },
    {
      href: "/games",
      icon: GamepadIcon,
      label: "Games",
      visibleToUser: true,
    },
    {
      href: "/profile",
      icon: UserIcon,
      label: "Profile",
      visibleToUser: true,
    },
    {
      href: "/createmaster",
      icon: ShieldUser,
      label: "Admin",
      visibleToUser: await getIsAdmin(),
    },
  ];

  const name = session.user.name;
  const fontSize = `${name.length > 15 ? 1.5 : 2}vw`;
  const constants = await getSystemConstants();

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* Sign Out Button */}
      <div className="absolute top-0 right-0 p-2 z-50">
        <ClientSignOut className="bg-black" />
      </div>

      {/* Company Logo */}
      <div className="flex flex-col items-start space-y-2 p-2 ml-4">
        <img
          src="/homescreen/CompanyLogo.png"
          alt="Logo"
          className="w-[15vw] h-auto max-w-xs"
        />
        <h1 className="text-[1.5vw] font-bold text-black">
          {String(constants.WELCOME_MESSAGE.value)}
        </h1>
      </div>

      {/* White circular overlay centered on screen */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
        <div className="w-[40vw] h-[40vw] rounded-full bg-white" />
      </div>

      {/* Middle red image */}
      <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
        <img
          src="/homescreen/bgred.png"
          alt="Center Illustration"
          className="w-[35vw] h-[35vw] object-contain"
        />
      </div>

      {/* Right‑side logo, center sitting on the circle’s right edge */}
      <div className="absolute z-20 top-1/2 left-[calc(50%_+_20vw)] -translate-x-1/2 -translate-y-1/2  ">
        <div className="w-[15vw] h-[15vw] rounded-full bg-white flex items-center justify-center shadow-lg">
          <img
            src="/homescreen/WildGeese.png"
            alt="Wild Geese"
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      {/* Buttons) */}
      <div className="absolute inset-0 flex items-center z-20">
        <div className="flex flex-col items-start px-[0vw] absolute left-[12vw] top-8/15 -translate-y-1/2">
          <h1
            style={{ fontSize }}
            className="font-bold text-black text-left mb-[1.5vh] leading-tight"
          >
            Hello, <br />
            {name}!
          </h1>
          <div className="flex flex-col gap-0 md:gap-1 lg:gap-2">
            {HomeMenuOptions.map((option) => (
              <HomeMenuOption
                key={option.href}
                href={option.href}
                icon={option.icon}
                label={option.label}
                visibleToUser={option.visibleToUser}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

//   return (
//     <BackgroundSwitcher>
//       <div className="flex flex-col gap-4">
//         <h1 className="text-4xl font-bold">Welcome, {session.user.name}!</h1>
//         {HomeMenuOptions.map((option) => (
//           <HomeMenuOption
//             key={option.href}
//             href={option.href}
//             icon={option.icon}
//             label={option.label}
//             visibleToUser={option.visibleToUser}
//           />
//         ))}
//       </div>
//     </BackgroundSwitcher>
//   );
// }
