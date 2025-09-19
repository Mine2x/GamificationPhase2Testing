"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Search, Plus, PackagePlus, AlertTriangle } from "lucide-react";
import { UserInventoryData } from "../types";
import { AddItemModal } from "./AddItemModal";
import { InventoryModal } from "./InventoryModal";
import { toast } from "sonner";
import CustomSpinner from "@/components/customspinner";
import { Item } from "@/types/item";

export default function ManageInventoryClient() {
  try {
    const [users, setUsers] = useState<UserInventoryData[]>([]);
    const [items, setItems] = useState<Item[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedUserForInventory, setSelectedUserForInventory] =
      useState<UserInventoryData | null>(null);
    const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
    const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch data from API on page mount
    useEffect(() => {
      const fetchData = async () => {
        setPageLoading(true);
        setError(null);
        try {
          const resp = await fetch(`/api/manage-inventory`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          });
          if (!resp.ok) {
            const body = await resp.json();
            throw new Error(body.error || "Failed to fetch initial data");
          }
          const body = await resp.json();
          const { allItemsData, userInventoryData } = body.data;
          setUsers(userInventoryData);
          setItems(allItemsData);
        } catch (err: any) {
          setError(err.message); // Set the error state to display in the UI
          toast.error(`Error: ${err.message}`);
        } finally {
          setPageLoading(false); // Always stop loading at the end
        }
      };

      fetchData();
    }, []);

    const handleAssignItem = async (
      userEmail: string,
      changes: {
        oldQuantities: Record<string, number>;
        newQuantities: Record<string, number>;
        lastModifiedDates: Record<string, string>;
      }
    ) => {
      setActionLoading(true);
      try {
        const resp = await fetch(`/api/manage-inventory`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userEmail,
            changes,
          }),
        });

        if (!resp.ok) {
          const body = await resp.json();
          toast.error(`Failed to update inventory: ${body.error}`);
          return; // Stop if the API call fails
        }

        // UI Update
        setUsers((prevUsers) =>
          prevUsers.map((user) => {
            if (user.USER_NAME === userEmail) {
              // Create a mutable copy of the user's items
              const updatedItems = [...user.USER_ITEMS];

              // Iterate over the changes and apply them
              Object.entries(changes.newQuantities).forEach(
                ([itemName, newQuantity]) => {
                  const itemIndex = updatedItems.findIndex(
                    (i) => i.ITEM_NAME === itemName
                  );

                  if (itemIndex !== -1) {
                    if (newQuantity === 0) {
                      // Remove the item if new quantity is 0
                      updatedItems.splice(itemIndex, 1);
                    } else {
                      // Update the quantity of the existing item
                      updatedItems[itemIndex] = {
                        ...updatedItems[itemIndex],
                        ITEM_QUANTITY: newQuantity,
                      };
                    }
                  }
                }
              );
              // Return the user with the fully updated item list
              return { ...user, USER_ITEMS: updatedItems };
            }
            return user;
          })
        );

        toast.success(`Successfully updated inventory for ${userEmail}`);
      } catch (error) {
        toast.error("An unexpected error occurred while updating inventory.");
        console.error(error);
      } finally {
        setActionLoading(false);
        setIsAddItemModalOpen(false);
      }
    };

    const onSaveChangesAction = async (
      userEmail: string,
      changes: {
        oldQuantities: Record<string, number>;
        newQuantities: Record<string, number>;
        lastModifiedDates: Record<string, string>;
      }
    ) => {
      setActionLoading(true);
      try {
        const resp = await fetch(`/api/manage-inventory`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userEmail,
            changes,
          }),
        });

        if (!resp.ok) {
          const body = await resp.json();
          toast.error(`Failed to update inventory: ${body.error}`);
          return; // Stop if the API call fails
        }

        const body = await resp.json();
        const userNewInventoryRaw: any[] = body.data;

        // Create new user inventory object to put inside users state, including latest lastModifiedDates
        const userNewInventory: UserInventoryData = {
          USER_NAME: userEmail,
          USER_DESCRIPTION: userNewInventoryRaw[0].USER_DESCRIPTION,
          USER_SHORT_DESCRIPTION: userNewInventoryRaw[0].USER_SHORT_DESCRIPTION,
          USER_IS_LOCKED: userNewInventoryRaw[0].USER_IS_LOCKED,
          USER_ITEMS: userNewInventoryRaw.map((obj) => ({
            ITEM_ID: obj.ITEM_ID,
            ITEM_NAME: obj.ITEM_NAME,
            ITEM_QUANTITY: obj.ITEM_QUANTITY,
            ITEM_TYPE: obj.ITEM_TYPE,
            ITEM_IS_ACTIVE: obj.ITEM_IS_ACTIVE,
            ITEM_FILENAME: obj.ITEM_FILENAME,
            ITEM_DESCRIPTION: obj.ITEM_DESCRIPTION,
            ITEM_MARKET_ITEM_NAME: obj.ITEM_MARKET_ITEM_NAME,
            ITEM_MARKET_VALUE: obj.ITEM_MARKET_VALUE,
            USER_ITEM_LAST_MODIFIED_DATE: obj.LAST_MODIFIED_DATE,
            ITEM_LAST_MODIFIED_DATE: obj.ITEM_LAST_MODIFIED_DATE,
            ITEM_LAST_MODIFIED_BY: obj.ITEM_LAST_MODIFIED_BY,
          })),
        };

        // UI Update
        setUsers((prevUsers) =>
          prevUsers.map((user) => {
            if (user.USER_NAME === userEmail) {
              return userNewInventory;
            }
            return user;
          })
        );

        toast.success(`Successfully updated inventory for ${userEmail}`);
      } catch (error) {
        toast.error("An unexpected error occurred while updating inventory.");
        console.error(error);
      } finally {
        setActionLoading(false);
        closeInventoryModal();
      }
    };

    const openInventoryModal = (user: UserInventoryData) => {
      setSelectedUserForInventory(user);
      setIsInventoryModalOpen(true);
    };

    const closeInventoryModal = () => {
      setSelectedUserForInventory(null);
      setIsInventoryModalOpen(false);
    };

    const filteredUsers = users.filter(
      (user) =>
        String(user.USER_NAME)
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        String(user.USER_DESCRIPTION)
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        String(user.USER_SHORT_DESCRIPTION)
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
    );

    const renderContent = () => {
      if (pageLoading) {
        return (
          <div className="h-[50vh] flex items-center justify-center">
            <CustomSpinner className="text-[var(--foreground)]" />
          </div>
        );
      }

      if (error) {
        return (
          <div className="h-[50vh] flex flex-col items-center justify-center text-destructive">
            <AlertTriangle className="w-12 h-12 mb-4" />
            <h2 className="text-xl font-semibold">Failed to load data</h2>
            <p>{error}</p>
          </div>
        );
      }

      return (
        <CardContent className="h-[50vh] overflow-y-scroll">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.USER_NAME}>
                  <TableCell>
                    <div className="flex flex-col gap-2">
                      <div className="flex gap-2">
                        <div className="font-medium">
                          {user.USER_DESCRIPTION}
                        </div>
                        {user.USER_IS_LOCKED && (
                          <Badge variant="destructive">Locked</Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {user.USER_NAME}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openInventoryModal(user)}
                      className="hover:cursor-pointer"
                    >
                      Manage Inventory
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      );
    };

    return (
      <div>
        <Card className="max-w-6xl mx-auto">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <PackagePlus className="w-5 h-5" />
                  Manage Inventory
                </CardTitle>
                <CardDescription>
                  Manage user inventory by giving and deleting items
                </CardDescription>
              </div>
              <Button onClick={() => setIsAddItemModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Assign Item
              </Button>
            </div>

            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </CardHeader>
          {renderContent()}
        </Card>

        <AddItemModal
          loading={actionLoading}
          isOpen={isAddItemModalOpen}
          onCloseAction={() => setIsAddItemModalOpen(false)}
          users={users}
          allItems={items}
          onAssignAction={handleAssignItem}
        />

        <InventoryModal
          loading={actionLoading}
          isOpen={isInventoryModalOpen}
          onCloseAction={closeInventoryModal}
          user={selectedUserForInventory}
          onSaveChangesAction={onSaveChangesAction}
        />
      </div>
    );
  } catch (error) {
    console.error("Error fetching data:", error);
    return (
      <div>
        <h2>Error fetching inventory data</h2>
      </div>
    );
  }
}
