"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Cog, Edit, Lock, Plus } from "lucide-react";
import { ConstantsCardProps } from "./types";
import { ConstantInfo, Constants } from "@/types/constant";
import EditConstantForm from "./EditConstantsForm";
import { toast } from "sonner";
import AddConstantDialog, { ConstantFormData } from "./AddConstantDialog";

export default function ConstantsCard({
  isSystemAdmin,
  initialConstants,
}: ConstantsCardProps) {
  const [constants, setConstants] = useState<Constants>(initialConstants);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [addConstantDialogOpen, setAddConstantDialogOpen] = useState(false);

  const handleEditConstant = async (
    key: string,
    updatedInfo: Partial<ConstantInfo>
  ) => {
    const hasChanges = Object.entries(updatedInfo).some(
      ([propKey, propValue]) => {
        // Skip comparison for metadata fields
        if (propKey === "lastModifiedDate" || propKey === "lastModifiedBy") {
          return false;
        }

        // Get the original value
        const originalValue = constants[key][propKey as keyof ConstantInfo];

        // Special handling for different types
        if (propKey === "value") {
          // Convert both to strings for comparison
          return String(originalValue) !== String(propValue);
        }

        // For boolean values, ensure they're compared as booleans
        if (propKey === "protected" && typeof propValue === "boolean") {
          return Boolean(originalValue) !== propValue;
        }

        if (propKey === "isActive" && typeof propValue === "boolean") {
          return Boolean(originalValue) !== propValue;
        }

        // For other fields, simple string comparison
        return String(originalValue) !== String(propValue);
      }
    );

    if (!hasChanges) {
      toast.info(`No changes detected for ${key}`);
      setEditingKey(null);
      return;
    }

    setLoading(true);

    try {
      // Snowflake DB change
      // Cache also validated together on server side
      const resp = await fetch(`/api/constants/${key}`, {
        method: "PUT",
        body: JSON.stringify({
          ...updatedInfo,
          lastModifiedDate: constants[key].lastModifiedDate, // keep original date
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const body = await resp.json();
      if (!body.success) {
        toast.error(`Failed to update ${key}: ${body.error}`);
        return;
      }

      // UI change
      const updatedConstants = {
        ...constants,
        [key]: {
          ...constants[key],
          ...body.data,
        },
      };

      setConstants(updatedConstants);
      setEditingKey(null);
      toast.success(`${key} updated successfully`);
    } catch (error) {
      toast.error(`Failed to update ${key}: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | null): string => {
    if (!dateString) {
      return new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    const [noFrac] = dateString.split(".");
    const iso = noFrac.replace(" ", "T") + "Z";

    const d = new Date(iso);
    if (isNaN(d.getTime())) {
      // fallback if parsing fails
      return dateString;
    }

    // 3) toLocaleString gives you both date + time
    return d.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true, // or false if you prefer 24h
    });
  };

  const filteredConstants = Object.entries(constants).filter(
    ([key, info]: [string, ConstantInfo]) =>
      key.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(info.value).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (info.description &&
        info.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleNewConstant = async (newConstant: ConstantFormData) => {
    try {
      setLoading(true);
      const resp = await fetch("/api/constants", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Constant_Key: newConstant.key,
          Constant_Value: String(newConstant.value),
          Constant_Type: newConstant.type,
          Constant_Description: newConstant.description,
          Constant_Protected: newConstant.protected ? 1 : 0,
          Constant_Is_Active: newConstant.isActive ? 1 : 0,
        }),
      });

      if (!resp.ok) {
        const errorBody = await resp.json();
        throw new Error(errorBody.error || "Failed to add new constant");
      }

      // UI update, create card for new constant by adding it to constants state
      const body = await resp.json();
      const dbNewConstant = body.data;

      setConstants((prev) => ({
        ...prev,
        [dbNewConstant.key]: {
          type: dbNewConstant.type,
          value: dbNewConstant.value,
          protected: dbNewConstant.protected,
          description: dbNewConstant.description,
          isActive: dbNewConstant.isActive,
          lastModifiedDate: dbNewConstant.lastModifiedDate,
          lastModifiedBy: dbNewConstant.lastModifiedBy,
        },
      }));

      toast.success("New constant added successfully");
    } catch (error) {
      toast.error(`Failed to add new constant: ${error}`);
    } finally {
      setLoading(false);
      setAddConstantDialogOpen(false);
    }
  };

  return (
    <div className="container mx-auto space-y-8">
      <Card className="w-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex gap-2 items-center">
                <Cog className="h-5 w-5" />
                Constants Management
              </CardTitle>
              <CardDescription>
                Manage application constants and configuration values
              </CardDescription>
            </div>
            <div className="grid grid-cols-1 gap-2">
              <div className="w-80">
                <Input
                  placeholder="Search constants..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="flex justify-end">
                {/* Add new button */}
                <Button
                  variant="add-constants"
                  onClick={() => setAddConstantDialogOpen(true)}
                >
                  <Plus className="h-5 w-5" />
                  Add new
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 h-[calc(70vh-8rem)] overflow-y-scroll">
          {/* Constants List */}
          <div className="space-y-2">
            {filteredConstants.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {searchTerm
                  ? `No constants found matching "${searchTerm}"`
                  : "No constants defined."}
              </div>
            ) : (
              filteredConstants.map(([key, info]: [string, ConstantInfo]) => (
                <Card key={key} className="relative">
                  <CardContent>
                    {editingKey === key ? (
                      <EditConstantForm
                        loading={loading}
                        isSystemAdmin={isSystemAdmin}
                        constantKey={key}
                        constantInfo={info}
                        onSave={(updatedInfo) =>
                          handleEditConstant(key, updatedInfo)
                        }
                        onCancel={() => setEditingKey(null)}
                      />
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-lg">{key}</h3>
                              <Badge
                                variant={
                                  info.type === "string"
                                    ? "default"
                                    : "secondary"
                                }
                              >
                                {info.type}
                              </Badge>
                              {info.protected && (
                                <Badge variant="destructive">
                                  <Lock />
                                  Protected
                                </Badge>
                              )}
                              <Badge
                                variant="default"
                                className={`${
                                  info.isActive ? "bg-green-500" : "bg-red-500"
                                }`}
                              >
                                {info.isActive ? "Active" : "Inactive"}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground font-mono bg-muted px-2 py-1 rounded">
                              {String(info.value)}
                            </p>
                            {info.description && (
                              <p className="text-sm text-muted-foreground">
                                {info.description}
                              </p>
                            )}
                          </div>
                          <div className="flex">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingKey(key)}
                              className="hover:cursor-pointer"
                              disabled={loading}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Last modified: {formatDate(info.lastModifiedDate)} by{" "}
                          {info.lastModifiedBy}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Add constant dialog */}
      <AddConstantDialog
        loading={loading}
        isOpen={addConstantDialogOpen}
        setIsOpenAction={setAddConstantDialogOpen}
        onSubmitAction={handleNewConstant}
      />
    </div>
  );
}
