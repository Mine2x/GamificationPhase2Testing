// idea kudos edit dropdown

import { CircleIcon } from "lucide-react";
import { useState, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface OptionItem {
  value: string;
  label: string;
  display?: string;
  color?: string; // Used if isColor is true
  icon?: string; // Used if isColor is false
}

interface DropdownSelectorProps {
  value: string;
  options: OptionItem[];
  onChange: (value: string) => void;
  label?: string;
  isColor?: boolean;
  required?: boolean;
}

export default function IdeaKudoDropdownSelector({
  value,
  options,
  onChange,
  label = "Select one",
  isColor = false,
  required,
}: DropdownSelectorProps) {
  const [internalValue, setInternalValue] = useState(value);

  useEffect(() => {
    setInternalValue(value);
  }, [value, options]);

  const handleSelectChange = (selected: string) => {
    setInternalValue(selected);
    onChange(selected);
  };

  return (
    <label className="block mb-1">
      <span className="font-semibold text-black">{label}</span>
      <Select
        value={internalValue}
        onValueChange={(e) => handleSelectChange(e)}
        required={required}
      >
        <SelectTrigger className="text-black w-full">
          <SelectValue placeholder="-- Select --" />
        </SelectTrigger>
        <SelectContent className="text-black bg-white">
          {options.map((option, index) => (
            <SelectItem
              key={index}
              value={option.value}
              className={isColor && option.color ? option.color : ""}
            >
              {isColor && option.color ? (
                <CircleIcon className={option.display} />
              ) : option.icon ? (
                `${option.icon} `
              ) : (
                ""
              )}
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
}
