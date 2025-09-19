"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Minus, Plus, Save, Trash2 } from "lucide-react";
import { InventoryModalProps } from "../types";
import CustomSpinner from "@/components/customspinner";
import ServerImage from "@/components/ServerImage";

export function InventoryModal({
  loading,
  isOpen,
  onCloseAction,
  user,
  onSaveChangesAction,
}: InventoryModalProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [oldQuantities, setOldQuantities] = useState<Record<string, number>>(
    {}
  );
  const [lastModifiedDates, setLastModifiedDates] = useState<
    Record<string, string>
  >({});

  // This effect runs when the modal is opened, capturing the initial state.
  useEffect(() => {
    if (isOpen && user) {
      const initialQuantities = user.USER_ITEMS.reduce((acc, item) => {
        acc[item.ITEM_NAME] = item.ITEM_QUANTITY;
        return acc;
      }, {} as Record<string, number>);

      const initialLastModifiedDates = user.USER_ITEMS.reduce((acc, item) => {
        acc[item.ITEM_NAME] = item.USER_ITEM_LAST_MODIFIED_DATE;
        return acc;
      }, {} as Record<string, string>);

      setOldQuantities(initialQuantities);
      setLastModifiedDates(initialLastModifiedDates);
      setQuantities({}); // Reset any pending changes from previous sessions
    }
  }, [isOpen, user]);

  const handleQuantityChange = (itemName: string, value: string) => {
    const newQuantity = Math.max(0, Number.parseInt(value) || 0);
    setQuantities((prev) => ({ ...prev, [itemName]: newQuantity }));
  };

  const handleUpdateQuantity = (itemName: string, change: number) => {
    if (!user) return;

    const currentItem = user.USER_ITEMS.find(
      (item) => item.ITEM_NAME === itemName
    );
    if (!currentItem) return;

    const currentQuantity = quantities[itemName] ?? currentItem.ITEM_QUANTITY;
    const newQuantity = Math.max(0, currentQuantity + change);

    setQuantities((prev) => ({ ...prev, [itemName]: newQuantity }));
  };

  const handleSave = () => {
    if (!user) return;

    const changedOldQuantities: Record<string, number> = {};
    const changedNewQuantities: Record<string, number> = {};
    const changedLastModifiedDates: Record<string, string> = {};

    // Identify only the items that have actually changed.
    Object.entries(quantities).forEach(([itemName, newQuantity]) => {
      const oldQuantity = oldQuantities[itemName];
      const lastModifiedDate = lastModifiedDates[itemName];
      if (oldQuantity !== undefined && oldQuantity !== newQuantity) {
        changedOldQuantities[itemName] = oldQuantity;
        changedNewQuantities[itemName] = newQuantity;
        changedLastModifiedDates[itemName] =
          lastModifiedDate || new Date().toISOString();
      }
    });

    // If there are changes, call the single action with the batch payload.
    if (Object.keys(changedNewQuantities).length > 0) {
      onSaveChangesAction(user.USER_NAME, {
        oldQuantities: changedOldQuantities,
        newQuantities: changedNewQuantities,
        lastModifiedDates: changedLastModifiedDates,
      });
    } else {
      onCloseAction(); // Close the modal if no changes were made
    }
  };

  // Only for UI change, need to press save changes to make it 0 in backend
  const handleRemoveUI = (itemName: string) => {
    if (!user) return;

    setQuantities((prev) => {
      const newQuantities = { ...prev };
      newQuantities[itemName] = 0; // Set to 0 to indicate removal
      return newQuantities;
    });
  };

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onCloseAction}>
      <DialogContent className="!max-w-fit !max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Manage Inventory - {user.USER_DESCRIPTION}</DialogTitle>
          <DialogDescription>{user.USER_NAME}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {user.USER_ITEMS.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>File</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Current Quantity</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {user.USER_ITEMS.filter((item) => item.ITEM_QUANTITY > 0)
                  .sort((a, b) =>
                    a.ITEM_DESCRIPTION.localeCompare(b.ITEM_DESCRIPTION)
                  )
                  .map((item) => {
                    const currentQuantity =
                      quantities[item.ITEM_NAME] ?? item.ITEM_QUANTITY;
                    return (
                      <TableRow key={item.ITEM_NAME}>
                        <TableCell>
                          <div className="font-medium">
                            {item.ITEM_DESCRIPTION}
                          </div>
                        </TableCell>
                        <TableCell>
                          <ServerImage
                            filename={item.ITEM_FILENAME}
                            dir="items"
                            alt={item.ITEM_DESCRIPTION}
                            className="h-12 w-12"
                          />
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{item.ITEM_TYPE}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleUpdateQuantity(item.ITEM_NAME, -1)
                              }
                              disabled={currentQuantity <= 0}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <Input
                              type="number"
                              min="0"
                              value={currentQuantity}
                              onChange={(e) =>
                                handleQuantityChange(
                                  item.ITEM_NAME,
                                  e.target.value
                                )
                              }
                              className="w-20 text-center"
                            />
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleUpdateQuantity(item.ITEM_NAME, 1)
                              }
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRemoveUI(item.ITEM_NAME)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No items assigned to this user</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onCloseAction}
            className="hover:cursor-pointer"
          >
            Cancel
          </Button>
          <Button onClick={handleSave} className="hover:cursor-pointer">
            {loading ? (
              <CustomSpinner />
            ) : (
              <span className="flex items-center gap-2">
                <Save className="w-3 h-3" />
                Save Changes
              </span>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
