"use client";

import { useState } from "react";
import { ColorMap, IconMap } from "@/components/StyleMap";
import { Category } from "./page";
import { EditIdeaCatDialog } from "./editideacatdialog";
import IdeaKudoDropdownSelector from "@/components/ideakudocomponents/IdeaKudoEditDropdown";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { timeout } from "@/components/uidelayer";
import { URL } from "@/lib/constants";

interface AddIdeaCategoryFormProps {
  categoryList: Category[];
  useremail: string;
}

export default function AddIdeaCategoryForm({
  categoryList,
  useremail,
}: AddIdeaCategoryFormProps) {
  const [categoryDesc, setCategoryDesc] = useState<string>("");
  const [icon, setIcon] = useState<string>("");
  const [color, setColor] = useState<string>("");
  const [isActive, setIsActive] = useState<boolean>(true);
  const router = useRouter();

  const handleAdd = async () => {
    try {
      const res = await fetch(
        `${URL}/api/snowflake/ideaboard?type=addideacat`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            SqlData: [
              {
                Category_Name: "",
                Category_Description: categoryDesc,
                Category_Icon: icon,
                Category_Color: color,
                Category_Is_Active: isActive ? "true" : "false",
                Last_Modified_By: useremail,
              },
            ],
          }),
        }
      );
      if (!res.ok) {
        throw new Error("Failed to add idea category");
      }
      // happy path
      // refresh the page
      router.refresh();
      // reset editing state
      resetFields();
      await timeout(500);
      // show toaster
      toast.success("Category has been added");
    } catch (error) {
      console.error("Error adding category: ", error);
    }
  };

  const resetFields = () => {
    setCategoryDesc("");
    setIcon("");
    setColor("");
    setIsActive(true);
  };

  return (
    <div className="max-w-2xl mx-auto items-center p-6">
      <h2 className="text-2xl font-bold text-gray-900">📚 Existing Category</h2>
      <div className="grid grid-cols-3 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categoryList.map((category) => {
          const boxClasses = category.CATEGORY_IS_ACTIVE
            ? `${ColorMap[category.CATEGORY_COLOR].color} text-gray-900`
            : "border-gray-300 bg-gray-100 text-gray-400";

          return (
            <div key={category.CATEGORY_NAME}>
              <EditIdeaCatDialog row={category} style={boxClasses} />
            </div>
          );
        })}
      </div>
      <div className="px-2">
        <form onSubmit={handleAdd}>
          <h2 className="text-2xl font-bold mt-4 mb-4 text-gray-900">
            📚 Add Category 📚
          </h2>
          <div className="space-y-4">
            <div className="border p-4 rounded bg-gray-50">
              <label className="block font-semibold mb-1 text-gray-700">
                Category Name
              </label>
              <input
                type="text"
                value={categoryDesc}
                placeholder="Input category name"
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
                required={true}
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
                required={true}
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

              <button
                className="bg-yellow-100 text-black px-4 py-2 rounded hover:bg-blue-700 cursor-pointer"
                type="submit"
              >
                Add Category
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
