import { useState } from "react";
import { EditConstantFormProps } from "./types";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { X, Save } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import CustomSpinner from "@/components/customspinner";

export default function EditConstantForm({
  loading,
  isSystemAdmin,
  constantKey,
  constantInfo,
  onSave,
  onCancel,
}: EditConstantFormProps) {
  const [editForm, setEditForm] = useState({
    value: String(constantInfo.value),
    type: constantInfo.type,
    protected: constantInfo.protected,
    isActive: constantInfo.isActive,
    description: constantInfo.description || "",
  });

  const handleSave = () => {
    onSave({
      value: editForm.value,
      type: editForm.type,
      protected: editForm.protected,
      isActive: editForm.isActive,
      description: editForm.description,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h3 className="font-semibold text-lg">{constantKey}</h3>
        <Badge variant="outline">Editing</Badge>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="edit-type">Type</Label>
          <div className="px-3 py-2 border border-input bg-muted rounded-md text-sm">
            {editForm.type}
          </div>
        </div>
        {isSystemAdmin && (
          <div className="flex gap-8">
            <div className="flex items-center space-x-2 pt-8">
              <Switch
                id="edit-protected"
                checked={editForm.protected}
                onCheckedChange={(checked) =>
                  setEditForm({ ...editForm, protected: checked })
                }
              />
              <Label htmlFor="edit-protected">Protected</Label>
            </div>
            <div className="flex items-center space-x-2 pt-8">
              <Switch
                id="edit-is-active"
                checked={editForm.isActive}
                onCheckedChange={(checked) =>
                  setEditForm({ ...editForm, isActive: checked })
                }
              />
              <Label htmlFor="edit-protected">Active</Label>
            </div>
            <div></div>
          </div>
        )}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="edit-value">Value</Label>
          {editForm.type === "number" ? (
            <Input
              id="edit-value"
              type="number"
              inputMode="numeric"
              value={editForm.value}
              onChange={(e) =>
                setEditForm({ ...editForm, value: e.target.value })
              }
            />
          ) : editForm.type === "boolean" ? (
            <Select
              value={editForm.value}
              onValueChange={(value) =>
                setEditForm({ ...editForm, value: value })
              }
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select a value" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value={"true"}>True</SelectItem>
                  <SelectItem value={"false"}>False</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          ) : editForm.type === "date" ? (
            <Calendar
              className="w-72 h-76"
              mode="single"
              selected={editForm.value ? new Date(editForm.value) : undefined}
              onSelect={(date: any) =>
                setEditForm({ ...editForm, value: date?.toISOString() || "" })
              }
              captionLayout="dropdown"
            />
          ) : (
            <Input
              id="edit-value"
              value={editForm.value}
              onChange={(e) =>
                setEditForm({ ...editForm, value: e.target.value })
              }
            />
          )}
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="edit-description">Description</Label>
          <Textarea
            id="edit-description"
            value={editForm.description}
            onChange={(e) =>
              setEditForm({ ...editForm, description: e.target.value })
            }
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel} disabled={loading}>
          <X className="h-4 w-4 mr-2" />
          Cancel
        </Button>
        <Button onClick={handleSave}>
          {loading ? (
            <CustomSpinner />
          ) : (
            <div className="flex gap-1 items-center">
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </div>
          )}
        </Button>
      </div>
    </div>
  );
}
