import { Card, CardContent } from "@/components/ui/card";
import { URL } from "@/lib/constants";
import React, { useEffect, useState } from "react";
import { ItemPhotoSelectorProps } from "../types";

function ItemPhotoSelector({
  allItems,
  filename,
  setFilename,
}: ItemPhotoSelectorProps) {
  const [itemPhotos, setItemPhotos] = useState<
    { filename: string; url: string; uploadedAt: string }[]
  >([]);

  useEffect(() => {
    const fetchPhotos = async () => {
      const resp = await fetch(`${URL}/api/assets/list?dir=items`);
      const data = await resp.json();
      setItemPhotos(
        data.filter(
          (photo: { filename: string; url: string; uploadedAt: string }) =>
            Object.values(allItems)
              .map((item) => item.ITEM_FILENAME)
              .includes(photo.filename)
        )
      );
    };
    fetchPhotos();
  }, []);

  return (
    <Card>
      <CardContent>
        <div className="grid grid-cols-4 lg:grid-cols-6 gap-4 justify-center px-2">
          {itemPhotos.map((photo) => (
            <div
              key={photo.filename}
              className={`flex items-center justify-center h-28 rounded ${
                photo.filename === filename ? "border-2 border-blue-500" : ""
              }`}
            >
              <img
                src={photo.url}
                alt={photo.filename}
                className={`max-h-24 max-w-full object-contain rounded hover:cursor-pointer`}
                onClick={() => setFilename(photo.filename)}
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default ItemPhotoSelector;
