export const IconMap: Record<string, string> = {
  book: "📚",
  briefcase: "💼",
  calendar: "📅",
  chat: "💬",
  collaboration: "🫱🏻‍🫲🏽",
  computer: "💻",
  creativity: "🎨",
  customer: "🧑‍💼",
  development: "🧠",
  efficiency: "⏱️",
  experience: "📞",
  focus: "🎯",
  gear: "⚙️",
  graph: "📊",
  group: "🧑‍🤝‍🧑",
  hammer: "🔨",
  happy: "😄",
  idea: "💡",
  improvement: "📈",
  info: "ℹ️",
  innovation: "🚀",
  message: "✉️",
  motivation: "🔥",
  performance: "🏁",
  person: "🧑",
  people: "👥",
  process: "🔁",
  productivity: "📦",
  robot: "🤖",
  smiley: "😊",
  star: "⭐",
  teamwork: "🤝",
  training: "🎓",
  wellbeing: "🧘",
  work_environment: "🏢",
  wrench: "🔧",

  default: "❓",
};

export const ColorMap: Record<
  string,
  { display: string; color: string; selected: string }
> = {
  amber: {
    display: "fill-amber-500",
    color: "bg-amber-50 border-amber-200 hover:bg-amber-100",
    selected: "bg-amber-100 border-amber-400",
  },
  blue: {
    display: "fill-blue-500",
    color: "bg-blue-50 border-blue-200 hover:bg-blue-100",
    selected: "bg-blue-100 border-blue-400",
  },
  cyan: {
    display: "fill-cyan-500",
    color: "bg-cyan-50 border-cyan-200 hover:bg-cyan-100",
    selected: "bg-cyan-100 border-cyan-400",
  },
  emerald: {
    display: "fill-emerald-500",
    color: "bg-emerald-50 border-emerald-200 hover:bg-emerald-100",
    selected: "bg-emerald-100 border-emerald-400",
  },
  fuchsia: {
    display: "fill-fuchsia-500",
    color: "bg-fuchsia-50 border-fuchsia-200 hover:bg-fuchsia-100",
    selected: "bg-fuchsia-100 border-fuchsia-400",
  },
  gray: {
    display: "fill-gray-500",
    color: "bg-gray-50 border-gray-200 hover:bg-gray-100",
    selected: "bg-gray-100 border-gray-400",
  },
  green: {
    display: "fill-green-500",
    color: "bg-green-50 border-green-200 hover:bg-green-100",
    selected: "bg-green-100 border-green-400",
  },
  indigo: {
    display: "fill-indigo-500",
    color: "bg-indigo-50 border-indigo-200 hover:bg-indigo-100",
    selected: "bg-indigo-100 border-indigo-400",
  },
  lime: {
    display: "fill-lime-500",
    color: "bg-lime-50 border-lime-200 hover:bg-lime-100",
    selected: "bg-lime-100 border-lime-400",
  },
  neutral: {
    display: "fill-neutral-300",
    color: "bg-neutral-50 border-neutral-200 hover:bg-neutral-100",
    selected: "bg-neutral-100 border-neutral-400",
  },
  orange: {
    display: "fill-orange-500",
    color: "bg-orange-50 border-orange-200 hover:bg-orange-100",
    selected: "bg-orange-100 border-orange-400",
  },
  pink: {
    display: "fill-pink-500",
    color: "bg-pink-50 border-pink-200 hover:bg-pink-100",
    selected: "bg-pink-100 border-pink-400",
  },
  purple: {
    display: "fill-purple-500",
    color: "bg-purple-50 border-purple-200 hover:bg-purple-100",
    selected: "bg-purple-100 border-purple-400",
  },
  red: {
    display: "fill-red-500",
    color: "bg-red-50 border-red-200 hover:bg-red-100",
    selected: "bg-red-100 border-red-400",
  },
  rose: {
    display: "fill-rose-500",
    color: "bg-rose-50 border-rose-200 hover:bg-rose-100",
    selected: "bg-rose-100 border-rose-400",
  },
  sky: {
    display: "fill-sky-500",
    color: "bg-sky-50 border-sky-200 hover:bg-sky-100",
    selected: "bg-sky-100 border-sky-400",
  },
  stone: {
    display: "fill-stone-500",
    color: "bg-stone-50 border-stone-200 hover:bg-stone-100",
    selected: "bg-stone-100 border-stone-400",
  },
  teal: {
    display: "fill-teal-500",
    color: "bg-teal-50 border-teal-200 hover:bg-teal-100",
    selected: "bg-teal-100 border-teal-400",
  },
  violet: {
    display: "fill-violet-500",
    color: "bg-violet-50 border-violet-200 hover:bg-violet-100",
    selected: "bg-violet-100 border-violet-400",
  },
  yellow: {
    display: "fill-yellow-400", // yellow-500 is often too dark; yellow-400 is more accurate
    color: "bg-yellow-50 border-yellow-200 hover:bg-yellow-100",
    selected: "bg-yellow-100 border-yellow-400",
  },
  zinc: {
    display: "fill-zinc-400",
    color: "bg-zinc-50 border-zinc-200 hover:bg-zinc-100",
    selected: "bg-zinc-100 border-zinc-400",
  },
  default: {
    display: "fill-gray-500",
    color: "bg-gray-50 border-gray-200 hover:bg-gray-100",
    selected: "bg-gray-100 border-gray-400",
  },
};

export const CategoryMap = (
  name: string,
  desc: string,
  iconKey: string,
  colorKey: string
): {
  name: string;
  desc: string;
  icon: string;
  color: string;
  selected: string;
} => {
  const icon = IconMap[iconKey] ?? IconMap["default"];
  const colorStyles = ColorMap[colorKey] ?? ColorMap["default"];

  return {
    name,
    desc,
    icon,
    color: colorStyles.color,
    selected: colorStyles.selected,
  };
};

export const BadgeMap = (
  name: string,
  desc: string,
  colorKey: string
): {
  name: string;
  desc: string;
  display: string;
  color: string;
  selected: string;
} => {
  const colorStyles = ColorMap[colorKey] ?? ColorMap["default"];

  return {
    name,
    desc,
    display: colorStyles.display,
    color: colorStyles.color,
    selected: colorStyles.selected,
  };
};
