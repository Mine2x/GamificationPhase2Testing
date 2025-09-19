import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "./page";
import { ColorMap, IconMap } from "@/components/StyleMap";
import { useState } from "react";
import IdeaKudoDropdownSelector from "@/components/ideakudocomponents/IdeaKudoEditDropdown";
import { useRouter } from "next/navigation";
import { timeout } from "@/components/uidelayer";
import { toast } from "sonner";
import { URL } from "@/lib/constants";
import { formatDateFromSfToSf } from "@/components/SnowflakeDateFormatter";

interface editKudoBadgeDialogProp {
  row: Badge;
  style: string;
}

export function EditKudoBadgeDialog({ row, style }: editKudoBadgeDialogProp) {
  const [open, setOpen] = useState<boolean>(false);
  const [badgeDesc, setBadgeDesc] = useState<string>("");
  const [color, setColor] = useState<string>("");
  const [isActive, setIsActive] = useState<boolean>();
  const router = useRouter();

  const handleEdit = async () => {
    const formattedlastModifiedDate = await formatDateFromSfToSf(
      row.LAST_MODIFIED_DATE
    );

    try {
      const res = await fetch(
        `${URL}/api/snowflake/ideaboard?type=editkudosbadge`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            SqlData: [
              {
                Kudos_Badge_Name: row.KUDOS_BADGE_NAME,
                Kudos_Badge_Description: badgeDesc,
                Kudos_Badge_Color: color,
                Badge_Is_Active: isActive ? "true" : "false",
                Last_Modified_By: row.LAST_MODIFIED_BY,
                Last_Modified_Date: formattedlastModifiedDate,
              },
            ],
          }),
        }
      );
      if (!res.ok) {
        throw new Error("Failed to update kudos badge");
      }
      // happy path
      // refresh the page
      router.refresh();
      // close the modal
      setOpen(false);
      // reset editing state
      await timeout(500);
      // show toaster
      toast.success("Kudos badge has been updated");
    } catch (error) {
      console.error("Error updating kudos badge: ", error);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(
        `${URL}/api/snowflake/ideaboard?type=deletekudosbadge`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            SqlData: [
              {
                Kudos_Badge_Name: row.KUDOS_BADGE_NAME,
              },
            ],
          }),
        }
      );
      if (!res.ok) {
        throw new Error("Failed to delete kudos badge");
      }
      // happy path
      // refresh the page
      router.refresh();
      // close the modal
      setOpen(false);
      await timeout(500);
      // show toaster
      toast.success("Kudos badge has been deleted");
    } catch (error) {
      console.error("Error deleting kudos badge:", error);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        // Reset state when dialog opens
        setBadgeDesc(row.KUDOS_BADGE_DESCRIPTION);
        setColor(row.KUDOS_BADGE_COLOR);
        setIsActive(row.BADGE_IS_ACTIVE);
      }}
    >
      <form>
        <DialogTrigger asChild>
          <div
            className={`relative h-24 flex categorys-center justify-center border-2 rounded-lg m-3 shadow p-4 ${style} cursor-pointer w-full`}
          >
            <div className="flex-1 flex justify-center text-center flex-col">
              <h2 className="text-l font-semibold text-blue-300 break-words whitespace-normal max-w-[180px]">
                {row.KUDOS_BADGE_DESCRIPTION}
              </h2>
            </div>
          </div>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogTitle></DialogTitle>
          <div className="fixed inset-0 flex justify-center items-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
              <h3 className="text-xl font-bold mb-4 text-black">
                Edit Category
              </h3>
              <label className="block font-semibold mb-1 text-gray-700">
                Category Name
              </label>
              <input
                type="text"
                defaultValue={row.KUDOS_BADGE_DESCRIPTION}
                onChange={(e) => setBadgeDesc(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 mb-2 w-full text-gray-900"
                required
              />
              <IdeaKudoDropdownSelector
                value={color}
                isColor={true}
                options={Object.keys(ColorMap).map((color) => ({
                  value: color,
                  label: color,
                  color: ColorMap[color].color,
                  display: ColorMap[color].display,
                }))}
                onChange={(value) => setColor(value)}
                label={"Select a color"}
              />
              <label className="flex items-center space-x-4 mt-1">
                <span className="font-semibold text-gray-900">
                  Item is Active
                </span>
                <label className="cursor-pointer">
                  <div className="relative">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-blue-600 transition-colors duration-300"></div>
                    <span className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-300 peer-checked:translate-x-5"></span>
                  </div>
                </label>
              </label>

              <div className="flex flex-row justify-between">
                <div className="mt-4">
                  <Button
                    className="px-4 py-2 bg-[#c06060be] rounded cursor-pointer hover:bg-[#c06060] text-white"
                    onClick={() => handleDelete()}
                  >
                    Delete
                  </Button>
                </div>
                <div className="mt-4 flex space-x-2">
                  <Button
                    className="px-4 py-2 bg-gray-300 rounded cursor-pointer"
                    onClick={() => setOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="px-4 py-2 bg-blue-600 text-white rounded cursor-pointer"
                    onClick={() => handleEdit()}
                  >
                    Save
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </form>
    </Dialog>
  );
}
