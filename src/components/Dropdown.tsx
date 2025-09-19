import { useState, useEffect } from "react";

interface DropdownSelectorProps {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  disabled?: boolean;
}

export default function DropdownSelector({
  value,
  options,
  onChange,
  label,
  placeholder = "Select one",
  disabled = false,
}: DropdownSelectorProps) {
  const [internalValue, setInternalValue] = useState(value);
  const [isCustom, setIsCustom] = useState(false);

  useEffect(() => {
    const custom = value !== "" && !options.includes(value);
    setIsCustom(custom);
    setInternalValue(value);
  }, [value, options]);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = e.target.value;
    if (selected === "__add_new__") {
      setIsCustom(true);
      setInternalValue("");
    } else {
      setIsCustom(false);
      setInternalValue(selected);
      onChange(selected);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInternalValue(newValue);
    onChange(newValue);
  };

  return (
    <label className="block mb-1">
      <span className="font-semibold text-black">{label}</span>
      <select
        className="w-full border px-3 py-2 mt-1 rounded mb-2 text-black"
        value={isCustom ? "__add_new__" : internalValue}
        onChange={handleSelectChange}
        disabled={disabled}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option, index) => (
          <option key={index} value={option}>
            {option}
          </option>
        ))}
        <option value="__add_new__">ADD NEW</option>
      </select>

      {isCustom && (
        <input
          type="text"
          className="w-full border px-3 py-2 mt-1 rounded mb-2"
          placeholder="Enter new dropdown item"
          value={internalValue}
          onChange={handleInputChange}
          disabled={disabled}
        />
      )}
    </label>
  );
}
