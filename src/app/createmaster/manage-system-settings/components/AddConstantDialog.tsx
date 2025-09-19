"use client";

import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import type { AddConstantDialogProps } from "./types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import CustomSpinner from "@/components/customspinner";
import { cn } from "@/lib/utils";
import { ALLOWED_TYPES } from "@/types/constant";

const constantSchema = z
  .object({
    type: z.enum(["string", "number", "date", "boolean"]),
    key: z.string().min(1, "Key is required"),
    value: z.any(), // Allow any type initially, we will refine it below
    protected: z.boolean(),
    description: z.string().min(1, "Description is required"),
    isActive: z.boolean(),
  })
  .refine(
    (data) => {
      if (data.type === "string") {
        // For strings, ensure it's not an empty string
        return typeof data.value === "string" && data.value.trim() !== "";
      }
      // For other types (number, boolean, date), their presence is sufficient
      // as they can't be "empty" in the same way a string can.
      return data.value !== undefined && data.value !== null;
    },
    {
      // This error message will be applied to the 'value' field
      message: "Value is required and cannot be empty.",
      path: ["value"],
    }
  );

export type ConstantFormData = z.infer<typeof constantSchema>;

function AddConstantDialog({
  isOpen,
  setIsOpenAction,
  loading,
  onSubmitAction,
}: AddConstantDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ConstantFormData>({
    resolver: zodResolver(constantSchema),
    defaultValues: {
      type: "string",
      key: "",
      value: "",
      protected: false,
      description: "",
      isActive: true,
    },
  });

  const selectedType = watch("type");

  // Clear all fields when dialog opens
  useEffect(() => {
    if (isOpen) {
      reset({
        type: "string",
        key: "",
        value: "",
        protected: false,
        description: "",
        isActive: true,
      });
    }
  }, [isOpen, reset]);

  // Reset value when type changes
  useEffect(() => {
    if (selectedType === "string") {
      setValue("value", "");
    } else if (selectedType === "number") {
      setValue("value", 0);
    } else if (selectedType === "date") {
      setValue("value", new Date());
    } else if (selectedType === "boolean") {
      setValue("value", false);
    }
  }, [selectedType, setValue]);

  const onSubmit = async (data: ConstantFormData) => {
    onSubmitAction(data);
  };

  const handleCancel = () => {
    reset();
    setIsOpenAction(false);
  };

  const renderValueInput = () => {
    switch (selectedType) {
      case "string":
        return (
          <Controller
            name="value"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                value={field.value as string}
                placeholder="Enter string value"
                disabled={loading}
              />
            )}
          />
        );

      case "number":
        return (
          <Controller
            name="value"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type="number"
                value={field.value as number}
                onChange={(e) =>
                  field.onChange(Number.parseFloat(e.target.value) || 0)
                }
                placeholder="Enter number value"
                disabled={loading}
              />
            )}
          />
        );

      case "date":
        return (
          <Controller
            name="value"
            control={control}
            render={({ field }) => (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !field.value && "text-muted-foreground"
                    )}
                    disabled={loading}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {field.value
                      ? format(field.value as Date, "PPP")
                      : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={field.value as Date}
                    onSelect={field.onChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            )}
          />
        );

      case "boolean":
        return (
          <Controller
            name="value"
            control={control}
            render={({ field }) => (
              <div className="flex items-center space-x-2">
                <Switch
                  checked={field.value as boolean}
                  onCheckedChange={field.onChange}
                  disabled={loading}
                />
                <Label>{field.value ? "True" : "False"}</Label>
              </div>
            )}
          />
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpenAction}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add System Constant</DialogTitle>
          <DialogDescription>
            Create a new system constant with the specified type and value.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={loading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {ALLOWED_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.type && (
              <p className="text-sm text-red-500">{errors.type.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="value">Key</Label>
            <Controller
              name="key"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  type="text"
                  placeholder="Enter constant key (name)"
                  disabled={loading}
                />
              )}
            />
            {errors.key && (
              <p className="text-sm text-red-500">{errors.key.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="value">Value</Label>
            {renderValueInput()}
            {errors.value && (
              <p className="text-sm text-red-500">{`${errors.value.message}`}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <Textarea
                  {...field}
                  placeholder="Enter description"
                  disabled={loading}
                  rows={3}
                />
              )}
            />
            {errors.description && (
              <p className="text-sm text-red-500">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Controller
                name="protected"
                control={control}
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={loading}
                  />
                )}
              />
              <Label>Protected</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={loading}
                  />
                )}
              />
              <Label>Active</Label>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={loading}
              className="hover:cursor-pointer"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="cursor-pointer">
              {loading ? (
                <>
                  <CustomSpinner />
                  Adding...
                </>
              ) : (
                "Add Constant"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default AddConstantDialog;
