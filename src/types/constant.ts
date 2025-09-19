export type AllowedType = "string" | "number" | "date" | "boolean";

type TypeMap = {
  string: string;
  number: number;
  date: Date;
  boolean: boolean;
};

export interface ConstantInfo<T extends AllowedType = AllowedType> {
  type: T;
  value: TypeMap[T];
  protected: boolean;
  description: string;
  isActive: boolean;
  isFallback: boolean;
  lastModifiedDate: string; // can leave this as ISO string
  lastModifiedBy: string;
}

export type Constants = Record<string, ConstantInfo>;

// Array of allowed types
export const ALLOWED_TYPES: AllowedType[] = [
  "string",
  "number",
  "date",
  "boolean",
];

// ==== Type validator functions ====
// Check if CONSTANT_VALUE is of its CONSTANT_TYPE
export const typeValidators: Record<
  AllowedType,
  (value: string) => { valid: boolean; parsed: any }
> = {
  string: (value) => ({
    valid: true,
    parsed: value,
  }),

  number: (value) => {
    const parsed = Number(value);
    return {
      valid: !Number.isNaN(parsed),
      parsed,
    };
  },

  date: (value) => {
    const parsed = new Date(value);
    return {
      valid: !isNaN(parsed.getTime()),
      parsed,
    };
  },

  boolean: (value) => {
    if (/^true$/i.test(value)) return { valid: true, parsed: true };
    if (/^false$/i.test(value)) return { valid: true, parsed: false };
    return { valid: false, parsed: null };
  },
};

export function validateValue(
  value: string,
  type: string
): { success: boolean; error?: string; parsedValue?: any } {
  if (!ALLOWED_TYPES.includes(type as AllowedType)) {
    return {
      success: false,
      error: `Unknown type '${type}'`,
    };
  }

  const validator = typeValidators[type as AllowedType];
  const result = validator(value);

  if (!result.valid) {
    return {
      success: false,
      error: `Value must be a valid ${type}`,
    };
  }

  return {
    success: true,
    parsedValue: result.parsed,
  };
}

// Coerce value to its type
export const coerceValue: {
  [K in AllowedType]: (raw: string) => TypeMap[K];
} = {
  string: (raw) => raw,
  number: (raw) => {
    const n = Number(raw);
    if (Number.isNaN(n)) throw new Error(`Invalid number: ${raw}`);
    return n;
  },
  boolean: (raw) => {
    if (/^true$/i.test(raw)) return true;
    if (/^false$/i.test(raw)) return false;
    throw new Error(`Invalid boolean: ${raw}`);
  },
  date: (raw) => {
    const d = new Date(raw);
    if (isNaN(d.getTime())) throw new Error(`Invalid date: ${raw}`);
    return d;
  },
};
