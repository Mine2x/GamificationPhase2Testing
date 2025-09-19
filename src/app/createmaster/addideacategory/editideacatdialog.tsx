import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Category } from "./page";
import { ColorMap, IconMap } from "@/components/StyleMap";
import { useState } from "react";
import IdeaKudoDropdownSelector from "@/components/ideakudocomponents/IdeaKudoEditDropdown";
import { useRouter } from "next/navigation";
import { timeout } from "@/components/uidelayer";
import { toast } from "sonner";
import { URL } from "@/lib/constants";
import { formatDateFromSfToSf } from "@/components/SnowflakeDateFormatter";

interface editIdeaCatDialogProp {
  row: Category;
  style: string;
}

export function EditIdeaCatDialog({ row, style }: editIdeaCatDialogProp) {
  const [open, setOpen] = useState<boolean>(false);
  const [categoryDesc, setCategoryDesc] = useState<string>("");
  const [icon, setIcon] = useState<string>("");
  const [color, setColor] = useState<string>("");
  const [isActive, setIsActive] = useState<boolean>();
  const router = useRouter();

  const handleEdit = async () => {
    const formattedlastModifiedDate = await formatDateFromSfToSf(
      row.LAST_MODIFIED_DATE
    );

    try {
      const res = await fetch(
        `${URL}/api/snowflake/ideaboard?type=editideacat`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            SqlData: [
              {
                Category_Name: row.CATEGORY_NAME,
                Category_Description: categoryDesc,
                Category_Icon: icon,
                Category_Color: color,
                Category_Is_Active: isActive ? "true" : "false",
                Last_Modified_By: row.LAST_MODIFIED_BY,
                Last_Modified_Date: formattedlastModifiedDate,
              },
            ],
          }),
        }
      );
      if (!res.ok) {
        throw new Error("Failed to update idea category");
      }
      // happy path
      // refresh the page
      router.refresh();
      // close the modal
      setOpen(false);
      // reset editing state
      await timeout(500);
      // show toaster
      toast.success("Idea category has been updated");
    } catch (error) {
      console.error("Error updating category: ", error);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(
        `${URL}/api/snowflake/ideaboard?type=deleteideacat`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            SqlData: [
              {
                Category_Name: row.CATEGORY_NAME,
              },
            ],
          }),
        }
      );
      if (!res.ok) {
        throw new Error("Failed to delete idea category");
      }
      // happy path
      // refresh the page
      router.refresh();
      // close the modal
      setOpen(false);
      await timeout(500);
      // show toaster
      toast.success("Idea category has been deleted");
    } catch (error) {
      console.error("Error deleting idea category:", error);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        // Reset state when dialog opens
        setCategoryDesc(row.CATEGORY_DESCRIPTION);
        setIcon(row.CATEGORY_ICON);
        setColor(row.CATEGORY_COLOR);
        setIsActive(row.CATEGORY_IS_ACTIVE);
      }}
    >
      <form>
        <DialogTrigger asChild>
          <div
            className={`relative h-24 flex categorys-center justify-center border-2 rounded-lg m-3 shadow p-4 ${style} cursor-pointer w-full`}
          >
            <div className="flex-1 flex justify-center text-center flex-col">
              <h2 className="text-l font-semibold text-blue-300 break-words whitespace-normal max-w-[180px]">
                {row.CATEGORY_DESCRIPTION}
              </h2>
              <p>{IconMap[row.CATEGORY_ICON]}</p>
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
                defaultValue={row.CATEGORY_DESCRIPTION}
                onChange={(e) => setCategoryDesc(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 mb-2 w-full text-gray-900"
                required
              />
              <IdeaKudoDropdownSelector
                value={icon}
                isColor={false}
                options={Object.keys(IconMap).map((icon) => ({
                  value: icon,
                  label: icon,
                  icon: IconMap[icon],
                }))}
                onChange={(value) => setIcon(value)}
                label={"Select an icon"}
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
