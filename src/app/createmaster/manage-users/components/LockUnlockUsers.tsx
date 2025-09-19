"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Lock, Unlock } from "lucide-react";
import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import SearchUsers from "./SearchUsers";
import { toast } from "sonner";
import CustomSpinner from "@/components/customspinner";

import { LockUnlockUsersComponentProps, ManagedUser } from "../types";

function LockUnlockUsersComponent({ users }: LockUnlockUsersComponentProps) {
  const timeOpened = new Date().toISOString();
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredUsers, setFilteredUsers] = useState(users);
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);
  const [isLockDialogOpen, setIsLockDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<"lock" | "unlock">("lock");
  const [loading, setLoading] = useState(false);

  const handleLockToggle = (user: ManagedUser, action: "lock" | "unlock") => {
    setSelectedUser(user);
    setActionType(action);
    setIsLockDialogOpen(true);
  };

  const confirmLockToggle = async () => {
    setLoading(true);
    if (selectedUser) {
      // Make api call to update DB
      const resp = await fetch("/api/manage-users/lock-unlock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: selectedUser.PK,
          userName: selectedUser.USER_NAME,
          actionType,
          timeOpened,
        }),
      });
      const json = await resp.json();
      setIsLockDialogOpen(false);
      setSelectedUser(null);

      if (!resp.ok) {
        toast.error(`Failed to ${actionType} user account: ${json.error}`);
      } else {
        // responsive UI change, update filtered users
        setFilteredUsers((prev) =>
          prev.map((u) =>
            u.PK === selectedUser!.PK
              ? {
                  ...u,
                  USER_IS_LOCKED: actionType === "lock",
                }
              : u
          )
        );
      }

      setLoading(false);
    }
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    if (term.trim() === "") {
      setFilteredUsers(users);
    } else {
      setFilteredUsers(
        users.filter((u) =>
          u.USER_NAME.toLowerCase().includes(term.toLowerCase())
        )
      );
    }
  };

  return (
    <div className="container mx-auto space-y-8">
      {/* User Lock/Unlock Section */}
      <Card>
        <CardHeader className="flex justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              User Access Management
            </CardTitle>
            <CardDescription>
              Lock or unlock user accounts to control access to the system.
            </CardDescription>
          </div>
          <SearchUsers
            searchTerm={searchTerm}
            setSearchTermAction={handleSearch}
          />
        </CardHeader>
        <CardContent className="max-h-[30rem] overflow-y-scroll">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.PK}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={`/api/assets/${user.AVATAR_FILENAME ? user.AVATAR_FILENAME.toUpperCase() : "AVATAR_00.PNG"}?dir=avatars`}
                          alt={user.USER_DESCRIPTION}
                        />
                        <AvatarFallback>
                          {user.USER_DESCRIPTION.split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">
                          {user.USER_DESCRIPTION}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {user.USER_NAME}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={user.USER_IS_LOCKED ? "destructive" : "default"}
                    >
                      {user.USER_IS_LOCKED ? (
                        <>
                          <Lock className="h-3 w-3 mr-1" />
                          Locked
                        </>
                      ) : (
                        <>
                          <Unlock className="h-3 w-3 mr-1" />
                          Active
                        </>
                      )}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {user.USER_ROLE}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {user.USER_IS_LOCKED ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleLockToggle(user, "unlock")}
                        className="hover:cursor-pointer text-green-600 hover:text-green-700"
                      >
                        <Unlock className="h-4 w-4 mr-1" />
                        Unlock
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleLockToggle(user, "lock")}
                        className="hover:cursor-pointer text-red-600 hover:text-red-700"
                      >
                        <Lock className="h-4 w-4 mr-1" />
                        Lock
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Lock/Unlock Confirmation Dialog */}
      <Dialog open={isLockDialogOpen} onOpenChange={setIsLockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === "lock"
                ? "Lock User Account"
                : "Unlock User Account"}
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to {actionType}{" "}
              {selectedUser ? selectedUser.USER_DESCRIPTION : "this user"}
              {"'s"} account?
              {actionType === "lock" &&
                " They will not be able to access the system until unlocked."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={loading}
              onClick={() => setIsLockDialogOpen(false)}
              className="hover:cursor-pointer"
            >
              Cancel
            </Button>
            {loading ? (
              <Button
                variant={actionType === "lock" ? "destructive" : "default"}
              >
                <CustomSpinner />
              </Button>
            ) : (
              <Button
                variant={actionType === "lock" ? "destructive" : "default"}
                disabled={loading}
                onClick={confirmLockToggle}
                className="hover:cursor-pointer"
              >
                {actionType === "lock" ? (
                  <>
                    <Lock className="h-4 w-4 mr-1" />
                    Lock Account
                  </>
                ) : (
                  <>
                    <Unlock className="h-4 w-4 mr-1" />
                    Unlock Account
                  </>
                )}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default LockUnlockUsersComponent;
