import { CreateMenuOptionProps } from "../types";
import CreateMenuOption from "./CreateMenuOption";
import { getIsSystemAdmin } from "@/lib/session";

export const createPathName = "createmaster";

const createMenuSections = [
  {
    title: "Assets",
    description: "Manage your assets like avatars and marketplace items.",
    sectionPath: "#assets",
  },
  {
    title: "IdeaBoards",
    description: "Create and manage idea category",
    sectionPath: "#ideakudosboards",
  },
  {
    title: "KudosBoards",
    description: "Create and manage kudos badges",
    sectionPath: "#ideakudosboards",
  },
  {
    title: "Leaderboards",
    description: "Create and manage leaderboards to track progress.",
    sectionPath: "#leaderboards",
  },
  {
    title: "Users",
    description: "Manage user accounts and teams.",
    sectionPath: "#users",
  },
  {
    title: "System",
    description: "Manage system settings and configurations.",
    sectionPath: "#system",
  },
];

export default async function CreateMasterClient({
  username,
}: {
  username: string;
}) {
  const isSystemAdmin = await getIsSystemAdmin();
  // UPDATE ICON MAP ION CREATE_MENU_OPTION IF NEW ICON IS USED
  const createMenuOptions: CreateMenuOptionProps[] = [
    {
      title: "Add/change Avatar",
      description: "Upload a new avatar or change current avatar.",
      actionTitle: "Upload/change Avatar",
      actionPath: `/${createPathName}/addavatar`,
      section: "Assets",
      icon: "Image",
      isVisible: true,
    },
    {
      title: "Manage Avatar",
      description: "Lock and unlock avatars.",
      actionTitle: "Manage Avatar",
      actionPath: `/${createPathName}/manageavatar`,
      section: "Assets",
      icon: "Lock",
      isVisible: true,
    },
    {
      title: "Add Item",
      description: "Create new and manage items.",
      actionTitle: "Add Item",
      actionPath: `/${createPathName}/additem`,
      section: "Assets",
      icon: "ShoppingCartIcon",
      isVisible: isSystemAdmin,
    },
    {
      title: "Add Team",
      description: "Create a new team for collaboration.",
      actionTitle: "Add Team",
      actionPath: `/${createPathName}/addteam`,
      section: "Users",
      icon: "Users",
      isVisible: true,
    },
    {
      title: "Add Category",
      description: "Create new and manage idea category.",
      actionTitle: "Add Idea Category",
      actionPath: `/${createPathName}/addideacategory`,
      section: "IdeaBoards",
      icon: "Category",
      isVisible: true,
    },
    {
      title: "Add Badge",
      description: "Create new and manage kudos badge.",
      actionTitle: "Add Kudos Badge",
      actionPath: `/${createPathName}/addkudosbadge`,
      section: "KudosBoards",
      icon: "Badge",
      isVisible: true,
    },
    {
      title: "Add Leaderboard",
      description: "Create a new leaderboard to track progress.",
      actionTitle: "Add Leaderboard",
      actionPath: `/${createPathName}/addleaderboard`,
      section: "Leaderboards",
      icon: "LayoutList",
      isVisible: true,
    },
    {
      title: "Add Leaderboard Reward",
      description: "Assign rewards to leaderboard positions.",
      actionTitle: "Add Reward",
      actionPath: `/${createPathName}/addreward`,
      section: "Leaderboards",
      icon: "HandCoinsIcon",
      isVisible: true,
    },
    {
      title: "Create User",
      description: "Create a new user account.",
      actionTitle: "Create User",
      actionPath: `/${createPathName}/create-user`,
      section: "Users",
      icon: "UserCircle2",
      isVisible: true,
    },
    {
      title: "Manage Users",
      description: "Manage user accounts and teams.",
      actionTitle: "Manage Users",
      actionPath: `/${createPathName}/manage-users`,
      section: "Users",
      icon: "BookUser",
      isVisible: true,
    },
    {
      title: "System Settings",
      description: "Manage system settings and configurations.",
      actionTitle: "Manage Settings",
      actionPath: `/${createPathName}/manage-system-settings`,
      section: "System",
      icon: "Cog",
      isVisible: true,
    },
    {
      title: "Manage Inventory",
      description: "Manage user inventory by giving and deleting items.",
      actionTitle: "Manage Inventory",
      actionPath: `/${createPathName}/manage-inventory`,
      section: "Users",
      icon: "PackagePlus",
      isVisible: isSystemAdmin,
    },
    {
      title: "View Performance",
      description: "View users performance",
      actionTitle: "View Performance",
      actionPath: `/${createPathName}/view-performance`,
      section: "Users",
      icon: "LineChart",
      isVisible: true,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto bg-[var(--card-alt)] shadow-md rounded-lg p-12 mt-8">
      <h1 className="text-3xl font-bold text-[var(--card-foreground)] mb-12">
        Hello, {username}! What would you like to do today?
      </h1>

      <div className="space-y-10">
        {createMenuSections.map((section) => (
          <div key={section.title} id={section.sectionPath.replace("#", "")}>
            <h2 className="text-2xl font-semibold text-[var(--card-alt-foreground)] mb-2">
              {section.title}
            </h2>
            <p className="mb-4 text-[var(--popover-foreground)]">
              {section.description}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {createMenuOptions
                .filter((option) => option.section === section.title)
                .map(
                  (option, idx) =>
                    option.isVisible && (
                      <CreateMenuOption key={idx} {...option} />
                    )
                )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
