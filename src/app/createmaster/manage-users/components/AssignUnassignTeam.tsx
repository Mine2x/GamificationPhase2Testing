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
import { cn } from "@/lib/utils";
import { Users, UserCheck, Pencil, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import React, { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import SearchUsers from "./SearchUsers";
import { toast } from "sonner";
import CustomSpinner from "@/components/customspinner";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
} from "@/components/ui/select";

import { useConstants } from "@/app/providers/ConstantsContext";
import { AssignUnassignTeamComponentProps, ManagedUser } from "../types";


function AssignUnassignTeamComponent({
  user,
  users,
  teamsColor,
  adminTeams,
}: AssignUnassignTeamComponentProps) {

  const constants = useConstants();
  const IS_SYSTEM_ADMIN =
    user?.role === constants.ROLE_MAP_SYSTEM_ADMIN.value || false;

  console.log("User Role: ", user?.role);

  var timeOpened = new Date().toISOString();
  const [filteredUsers, setFilteredUsers] = useState(users);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);
  const [selectedTeams, setSelectedTeams] = useState<string[]>([]);
  const [teamUsernames, setTeamUsernames] = useState<Record<string, string>>(
    {}
  );
  const [originalTeams, setOriginalTeams] = useState<string[]>([]);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);

  // Edit user's name (USER_DESCRIPTION in Snowflake) and orgnization
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [newUserDescription, setNewUserDescription] = useState<string>("");
  const [newUserShortDescription, setNewUserShortDescription] = useState<string>("");
  const [newUserRole, setNewUserRole] = useState<string>("");
  const [newUserLeaderboardIncluded, setNewUserLeaderboardIncluded] = useState(false);
  const [newUserOrganization, setNewUserOrganization] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const getTeamColor = (teamName: string) => {
    return (
      teamsColor.find((team) => team.name === teamName)?.color || "bg-gray-500"
    );
  };

  const handleEditUser = (user: ManagedUser) => {
    if (user) {
      setSelectedUser(user);
      setNewUserDescription(user.USER_DESCRIPTION);
      setNewUserShortDescription(user.USER_SHORT_DESCRIPTION);
      setNewUserRole(user.USER_ROLE);
      setNewUserLeaderboardIncluded(user.USER_LEADERBOARD_IS_INCLUDED);
      setNewUserOrganization(user.USER_ORGANIZATION_NAME);
      setIsUserDialogOpen(true);
    }
  };

  const handleTeamAssignment = (user: ManagedUser) => {
    if (user) {
      setSelectedUser(user);
      setSelectedTeams(user.USER_TEAMS.map((team) => team.USER_TEAM_NAME));
      setTeamUsernames(
        user.USER_TEAMS.reduce((acc, team) => {
          acc[team.USER_TEAM_NAME] = team.USER_TEAM_USER_NAME;
          return acc;
        }, {} as Record<string, string>)
      );
      setOriginalTeams(user.USER_TEAMS.map((team) => team.USER_TEAM_NAME));
      setIsTeamDialogOpen(true);
    }
  };

  const handleSaveTeamAssignment = async () => {
    if (selectedUser) {
      setLoading(true);

      // ==== Input Validation ====
      const newTeams = selectedTeams.filter(
        (team) => !originalTeams.includes(team)
      );

      // check if any new team is missing a username
      const missingUsername = newTeams.some(
        (team) => !teamUsernames[team] || teamUsernames[team].trim() === ""
      );
      if (missingUsername) {
        setLoading(false);
        toast.error("Please enter a username for every newly assigned team.");
        return;
      }

      // ==== Send api request to update db ====
      const resp = await fetch("/api/manage-users/assign-teams", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: selectedUser.PK,
          userName: selectedUser.USER_NAME,
          originalTeams,
          selectedTeams,
          teamUsernames,
          timeOpened,
        }),
      });

      const body = await resp.json();
      if (resp.ok) {
        // Create updated user object with updated teams
        const updatedUser = {
          ...selectedUser,
          USER_TEAMS: selectedTeams.map((team) => ({
            USER_TEAM_NAME: team,
            USER_TEAM_USER_NAME: teamUsernames[team] || "",
          })),
        };

        // Update entry in filteredUsers for responsive UI
        setFilteredUsers((prev) =>
          prev.map((user) => (user.PK === selectedUser.PK ? updatedUser : user))
        );
        toast.success(
          `Teams updated for ${selectedUser.USER_DESCRIPTION} successfully!`
        );
      } else {
        // Handle error response
        console.warn(body.error);
        toast.error(
          `Failed to update teams for ${selectedUser.USER_DESCRIPTION}: ${body.error}`
        );
      }

      setIsTeamDialogOpen(false);
      setSelectedUser(null);
      setSelectedTeams([]);
      setTeamUsernames({});
      setOriginalTeams([]);
      setLoading(false);
    }
  };

  const handleSaveUserAssignment = async () => {
    if (selectedUser) {
      if (newUserDescription.trim() === "") {
        toast.error("Please enter a new user name.");
        return;
      }

      setLoading(true);
      const resp = await fetch("/api/manage-users/edit-user-details", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Pk: selectedUser.PK,
          User_Name: selectedUser.USER_NAME,
          newUserDescription,
          newUserShortDescription,
          newUserRole,
          newUserLeaderboardIncluded,
          newUserOrganization,
          timeOpened,
        }),
      });

      const body = await resp.json();
      if (resp.ok) {
        // Create updated user object with updated teams
        const updatedUser = {
          ...selectedUser,
          USER_DESCRIPTION: newUserDescription,
          USER_SHORT_DESCRIPTION: newUserShortDescription,
          USER_ROLE: newUserRole,
          USER_LEADERBOARD_IS_INCLUDED: newUserLeaderboardIncluded,
          USER_ORGANIZATION_NAME: newUserOrganization,
        };

        // Update entry in filteredUsers for responsive UI
        setFilteredUsers((prev) =>
          prev.map((user) => (user.PK === selectedUser.PK ? updatedUser : user))
        );

        toast.success(
          `User description updated for ${selectedUser.USER_DESCRIPTION} successfully!`
        );
      } else {
        // Handle error response
        console.warn(body.error);
        toast.error(
          `Failed to update ${selectedUser.USER_DESCRIPTION}: ${body.error}`
        );
      }

      setIsUserDialogOpen(false);
      setSelectedUser(null);
      setNewUserDescription("");
      setNewUserRole("");
      setNewUserShortDescription("");
      setNewUserLeaderboardIncluded(false);
      setLoading(false);
    }
  };

  const toggleTeamSelection = (teamName: string) => {
    setSelectedTeams((prev) =>
      prev.includes(teamName)
        ? prev.filter((name) => name !== teamName)
        : [...prev, teamName]
    );
    setTeamUsernames((prev) => ({
      ...prev,
      [teamName]: prev[teamName] || "", // Ensure there's always a value
    }));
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
      {/* Team Assignment Section */}
      <Card>
        <CardHeader className="flex justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Team Assignment Management
            </CardTitle>
            <CardDescription>
              Assign and unassign users to teams. Users can be members of
              multiple teams.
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
                <TableHead>Current Teams</TableHead>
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
                          alt={user.USER_NAME}
                        />
                        <AvatarFallback>
                          {user.USER_NAME.split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex gap-4 items-center">
                        <div>
                          <div className="font-medium">
                            {user.USER_DESCRIPTION}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {user.USER_NAME}
                          </div>
                        </div>
                        <Pencil
                          size={16}
                          onClick={() => handleEditUser(user)}
                          className="hover:cursor-pointer"
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {user.USER_TEAMS.length > 0 ? (
                        user.USER_TEAMS.map((team, i) => (
                          <Badge
                            key={i}
                            variant="secondary"
                            className="text-xs"
                          >
                            <div
                              className={cn(
                                "w-2 h-2 rounded-full mr-1",
                                getTeamColor(team.USER_TEAM_NAME)
                              )}
                            />
                            {team.USER_TEAM_NAME}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          No teams assigned
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    <Badge variant="outline" className="text-xs">
                      {user.USER_ROLE}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTeamAssignment(user)}
                      className="hover:cursor-pointer"
                    >
                      <UserCheck className="hover:cursor-pointer h-4 w-4 mr-1" />
                      Manage Teams
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Team Assignment Dialog */}
      <Dialog open={isTeamDialogOpen} onOpenChange={setIsTeamDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Manage Team Assignment</DialogTitle>
            <DialogDescription>
              Select teams to assign to{" "}
              {selectedUser ? selectedUser.USER_DESCRIPTION : "this user"}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Label>Select Teams</Label>
            <div className="grid grid-cols-1 gap-4">
              {adminTeams.map((team) => (
                <div
                  key={team.USER_TEAM_NAME}
                  className="flex items-center space-x-2"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <Checkbox
                        id={team.USER_TEAM_NAME}
                        checked={selectedTeams.includes(team.USER_TEAM_NAME)}
                        onCheckedChange={() =>
                          toggleTeamSelection(team.USER_TEAM_NAME)
                        }
                      />
                      <Label
                        htmlFor={team.USER_TEAM_NAME}
                        className={`flex items-center gap-2 cursor-pointer ${selectedTeams.includes(team.USER_TEAM_NAME)
                          ? ""
                          : "text-muted-foreground/80"
                          }`}
                      >
                        <div
                          className={cn(
                            "w-3 h-3 rounded-full",
                            getTeamColor(team.USER_TEAM_NAME)
                          )}
                        />
                        {team.USER_TEAM_NAME}
                      </Label>
                    </div>
                    {originalTeams.includes(team.USER_TEAM_NAME) ? (
                      <Badge
                        variant={
                          selectedTeams.includes(team.USER_TEAM_NAME)
                            ? "outline"
                            : "secondary"
                        }
                        className="text-xs"
                      >
                        {selectedUser?.USER_TEAMS.find(
                          (user) => user.USER_TEAM_NAME === team.USER_TEAM_NAME
                        )?.USER_TEAM_USER_NAME || "Not Assigned"}
                      </Badge>
                    ) : selectedTeams.includes(team.USER_TEAM_NAME) ? (
                      <Input
                        placeholder="Enter user name"
                        className="h-8"
                        onChange={(e) =>
                          setTeamUsernames((prev) => ({
                            ...prev,
                            [team.USER_TEAM_NAME]: e.target.value,
                          }))
                        }
                      />
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsTeamDialogOpen(false)}
            >
              Cancel
            </Button>
            {loading ? (
              <Button disabled>
                <CustomSpinner />
              </Button>
            ) : (
              <Button onClick={handleSaveTeamAssignment}>Save Changes</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit user Dialog */}
      <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit User Details</DialogTitle>
            <DialogDescription>
              Edit details for{" "}
              {selectedUser ? selectedUser.USER_DESCRIPTION : "this user"}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label className="flex items-center gap-2 cursor-pointer">
              Change Full Name
            </Label>
            <Input
              type="text"
              placeholder={
                selectedUser
                  ? selectedUser.USER_DESCRIPTION
                  : "Enter new user description for unknown user"
              }
              value={newUserDescription}
              onChange={(e) => setNewUserDescription(e.target.value)}
              className="placeholder:text-muted-foreground placeholder:italic"
            />

            <Label className="flex items-center gap-2 cursor-pointer">
              Change Short Name
            </Label>
            <Input
              type="text"
              placeholder={
                selectedUser
                  ? selectedUser.USER_SHORT_DESCRIPTION
                  : "Enter new user short description for unknown user"
              }
              value={newUserShortDescription}
              onChange={(e) => setNewUserShortDescription(e.target.value)}
              className="placeholder:text-muted-foreground placeholder:italic"
            />
            {IS_SYSTEM_ADMIN && (
              <>
                <Label className="flex items-center gap-2 cursor-pointer">
                  Change Role
                </Label>
                <Select value={newUserRole} onValueChange={setNewUserRole}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Role</SelectLabel>
                      <SelectItem
                        value={String(constants.ROLE_MAP_USER.value)}
                      >
                        User
                      </SelectItem>
                      <SelectItem
                        value={String(
                          constants.ROLE_MAP_LOCAL_ADMIN.value
                        )}
                      >
                        Local Admin
                      </SelectItem>
                      <SelectItem
                        value={String(
                          constants.ROLE_MAP_SYSTEM_ADMIN.value
                        )}
                      >
                        System Admin
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </>
            )}
            <Label className="flex items-center gap-2 cursor-pointer">
              Participate in Leaderboard?
            </Label>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={newUserLeaderboardIncluded === true}
                onChange={() =>
                  setNewUserLeaderboardIncluded(!newUserLeaderboardIncluded)
                }
                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm">
                {newUserLeaderboardIncluded ? "Yes" : "No"}
              </span>
            </div>

            <Label className="flex items-center gap-2 cursor-pointer">
              Change Organization
            </Label>
            <Input
              type="text"
              placeholder={
                selectedUser
                  ? selectedUser.USER_ORGANIZATION_NAME
                  : "Enter new user organization name for unknown user"
              }
              value={newUserOrganization ?? ""}
              onChange={(e) => setNewUserOrganization(e.target.value)}
              className="placeholder:text-muted-foreground placeholder:italic"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsUserDialogOpen(false);
                setSelectedUser(null);
                setNewUserDescription("");
                setNewUserShortDescription("");
                setNewUserRole("");
                setNewUserLeaderboardIncluded(false);
                setNewUserOrganization("");
              }}
            >
              Cancel
            </Button>
            {loading ? (
              <Button disabled>
                <CustomSpinner />
              </Button>
            ) : (
              <Button onClick={handleSaveUserAssignment}>Save Changes</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AssignUnassignTeamComponent;
