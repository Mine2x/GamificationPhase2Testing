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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, ChevronsUpDown, X, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import CustomSpinner from "@/components/customspinner";
import { AddItemModalProps } from "../types";

export function AddItemModal({
  loading,
  isOpen,
  onCloseAction,
  users,
  allItems,
  onAssignAction,
}: AddItemModalProps) {
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [oldQuantities, setOldQuantities] = useState<Record<string, number>>(
    {}
  );
  const [lastModifiedDates, setLastModifiedDates] = useState<
    Record<string, string>
  >({});
  const [userOpen, setUserOpen] = useState(false);
  const [itemOpen, setItemOpen] = useState(false);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      // Reset all states when modal opens
      setSelectedUser("");
      setSelectedItems([]);
      setQuantities({});
      setOldQuantities({});
      setLastModifiedDates({});
      setUserOpen(false);
      setItemOpen(false);
    }
  }, [isOpen]);

  // Update old quantities and last modified dates when user is selected
  useEffect(() => {
    if (selectedUser && isOpen) {
      const user = users.find((u) => u.USER_NAME === selectedUser);
      if (user) {
        const initialOldQuantities = user.USER_ITEMS.reduce((acc, item) => {
          acc[item.ITEM_NAME] = item.ITEM_QUANTITY;
          return acc;
        }, {} as Record<string, number>);

        const initialLastModifiedDates = user.USER_ITEMS.reduce((acc, item) => {
          acc[item.ITEM_NAME] =
            item.USER_ITEM_LAST_MODIFIED_DATE || new Date().toISOString();
          return acc;
        }, {} as Record<string, string>);

        setOldQuantities(initialOldQuantities);
        setLastModifiedDates(initialLastModifiedDates);
      }
    }
  }, [selectedUser, users, isOpen]);

  const handleAssign = () => {
    if (selectedUser && selectedItems.length > 0 && allQuantitiesFilled()) {
      const newQuantities: Record<string, number> = {};
      const finalOldQuantities: Record<string, number> = {};
      const finalLastModifiedDates: Record<string, string> = {};

      selectedItems.forEach((itemName) => {
        const assignedQuantity = quantities[itemName] || 0;
        const existingQuantity = oldQuantities[itemName] || 0;
        const lastModified =
          lastModifiedDates[itemName] || new Date().toISOString();

        // New quantity is existing + assigned
        newQuantities[itemName] = existingQuantity + assignedQuantity;
        finalOldQuantities[itemName] = existingQuantity;
        finalLastModifiedDates[itemName] = lastModified;
      });

      onAssignAction(selectedUser, {
        oldQuantities: finalOldQuantities,
        newQuantities: newQuantities,
        lastModifiedDates: finalLastModifiedDates,
      });
    }
  };

  const handleItemSelect = (itemName: string) => {
    setSelectedItems((prev) => {
      if (prev.includes(itemName)) {
        // Remove item and its quantity
        const updated = prev.filter((name) => name !== itemName);
        setQuantities((prevQuantities) => {
          const updatedQuantities = { ...prevQuantities };
          delete updatedQuantities[itemName];
          return updatedQuantities;
        });
        return updated;
      } else {
        // Add item with default quantity of 1
        setQuantities((prevQuantities) => ({
          ...prevQuantities,
          [itemName]: 1,
        }));
        return [...prev, itemName];
      }
    });
  };

  const handleQuantityChange = (itemName: string, quantity: number) => {
    setQuantities((prev) => ({
      ...prev,
      [itemName]: Math.max(1, quantity),
    }));
  };

  const removeSelectedItem = (itemName: string) => {
    setSelectedItems((prev) => prev.filter((name) => name !== itemName));
    setQuantities((prev) => {
      const updated = { ...prev };
      delete updated[itemName];
      return updated;
    });
  };

  const allQuantitiesFilled = () => {
    return selectedItems.every((itemName) => {
      const quantity = quantities[itemName];
      return quantity && quantity > 0;
    });
  };

  const selectedUserData = users.find((u) => u.USER_NAME === selectedUser);

  return (
    <Dialog open={isOpen} onOpenChange={onCloseAction}>
      <DialogContent className="!max-w-fit !min-w-lg">
        <DialogHeader>
          <DialogTitle>Assign Items to User</DialogTitle>
          <DialogDescription>
            Select a user and multiple items to assign with quantities.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Select User</Label>
            <Popover open={userOpen} onOpenChange={setUserOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={userOpen}
                  className="w-full justify-between bg-transparent"
                >
                  {selectedUser
                    ? users.find((user) => user.USER_NAME === selectedUser)
                        ?.USER_NAME
                    : "Choose a user..."}
                  <ChevronsUpDown className="opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder="Search users..." className="h-9" />
                  <CommandList>
                    <CommandEmpty>No user found.</CommandEmpty>
                    <CommandGroup>
                      {users.map((user) => (
                        <CommandItem
                          key={user.USER_NAME}
                          value={user.USER_NAME}
                          onSelect={(currentValue) => {
                            setSelectedUser(
                              currentValue === selectedUser ? "" : currentValue
                            );
                            setUserOpen(false);
                          }}
                        >
                          <div className="flex flex-col">
                            <span>{user.USER_NAME}</span>
                            <span className="text-xs text-muted-foreground">
                              {user.USER_SHORT_DESCRIPTION}
                            </span>
                          </div>
                          <Check
                            className={cn(
                              "ml-auto",
                              selectedUser === user.USER_NAME
                                ? "opacity-100"
                                : "opacity-0"
                            )}
                          />
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <Label>Select Items</Label>
            <Popover open={itemOpen} onOpenChange={setItemOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={itemOpen}
                  className="w-full justify-between bg-transparent"
                >
                  {selectedItems.length > 0
                    ? `${selectedItems.length} item(s) selected`
                    : "Choose items..."}
                  <ChevronsUpDown className="opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder="Search items..." className="h-9" />
                  <CommandList>
                    <CommandEmpty>No item found.</CommandEmpty>
                    <CommandGroup>
                      {allItems
                        .filter((item) => item.ITEM_IS_ACTIVE)
                        .map((item) => (
                          <CommandItem
                            key={item.ITEM_NAME}
                            value={`${item.ITEM_NAME} ${item.ITEM_DESCRIPTION} ${item.ITEM_TYPE}`}
                            onSelect={() => handleItemSelect(item.ITEM_NAME)}
                          >
                            <div className="flex items-center gap-2 flex-1">
                              <span>{item.ITEM_DESCRIPTION}</span>
                              <Badge variant="secondary">
                                {item.ITEM_TYPE}
                              </Badge>
                              <Badge
                                variant="outline"
                                className={`${
                                  item.ITEM_IS_ACTIVE
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                Active
                              </Badge>
                            </div>
                            <Check
                              className={cn(
                                "ml-auto",
                                selectedItems.includes(item.ITEM_NAME)
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                          </CommandItem>
                        ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {selectedItems.length > 0 && (
            <div>
              <Label>Set Quantities for Selected Items</Label>
              <div className="space-y-3 mt-2 max-h-48 overflow-y-auto">
                {selectedItems.map((itemName) => {
                  const item = allItems.find((i) => i.ITEM_NAME === itemName);
                  if (!item) return null;

                  const currentUserQuantity = oldQuantities[itemName] || 0;
                  const assigningQuantity = quantities[itemName] || 1;

                  return (
                    <div
                      key={itemName}
                      className="flex items-center gap-3 p-3 border rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="font-medium">
                          {item.ITEM_DESCRIPTION}
                        </div>
                        <div className="flex gap-1 mt-1">
                          <Badge
                            variant="outline"
                            className={`${
                              item.ITEM_IS_ACTIVE
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {item.ITEM_IS_ACTIVE ? "Active" : "Inactive"}
                          </Badge>
                          {currentUserQuantity > 0 && (
                            <Badge variant="default">
                              User has: {currentUserQuantity}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Label
                          htmlFor={`quantity-${itemName}`}
                          className="text-sm"
                        >
                          Add:
                        </Label>
                        <Input
                          id={`quantity-${itemName}`}
                          type="number"
                          min="1"
                          value={assigningQuantity}
                          onChange={(e) =>
                            handleQuantityChange(
                              itemName,
                              Number.parseInt(e.target.value) || 1
                            )
                          }
                          className="w-20"
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSelectedItem(itemName)}
                        className="text-destructive hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {selectedUserData && (
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm font-medium">
                {selectedUserData.USER_DESCRIPTION}
              </p>
              <div className="mt-2">
                {selectedUserData.USER_ITEMS.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {selectedUserData.USER_ITEMS.filter(
                      (item) => item.ITEM_QUANTITY > 0
                    ).map((item) => (
                      <Badge key={item.ITEM_NAME} variant="secondary">
                        {item.ITEM_DESCRIPTION} (x{item.ITEM_QUANTITY})
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    This user currently has no items.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onCloseAction}
            className="hover:cursor-pointer bg-transparent"
          >
            Cancel
          </Button>
          <Button
            onClick={handleAssign}
            disabled={
              !selectedUser ||
              selectedItems.length === 0 ||
              !allQuantitiesFilled()
            }
            className="hover:cursor-pointer"
          >
            {loading ? (
              <CustomSpinner />
            ) : (
              <span className="flex items-center gap-2">
                <Plus className="w-3 h-3" />
                Assign Items ({selectedItems.length})
              </span>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
