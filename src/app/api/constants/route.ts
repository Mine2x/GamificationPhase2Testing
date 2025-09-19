import { AllowedType, coerceValue, Constants } from "@/types/constant";
import { callProcedure } from "@/lib/snowflake";
import { NextResponse } from "next/server";
import { getRequiredSession } from "@/lib/session";
import { ConstantFormData } from "@/app/createmaster/manage-system-settings/components/AddConstantDialog";
import { revalidateTag } from "next/cache";

export async function GET() {
  revalidateTag("system-constants");


  let raw;
  try {
    // Isolate callProcedure in its own try block
    raw = await callProcedure("PERFORM_SQL_SYSTEM_CONSTANTS", [
      "SELECT",
      JSON.stringify([]),
    ]);
  } catch (e: any) {
    console.error("callProcedure failed:", e);
    return NextResponse.json(
      {
        success: false,
        error: `Database call failed: ${e?.message || JSON.stringify(e) || "Unknown error"}`,
      },
      { status: 500 }
    );
  }

  // Validate raw response
  if (!raw || raw.length === 0 || typeof raw[0] !== "object") {
    return NextResponse.json(
      { success: false, error: "No constants found or invalid format" },
      { status: 404 }
    );
  }

  try {
    const json = Object.values(raw[0])[0];
    if (!json || typeof json !== "string") {
      return NextResponse.json(
        { success: false, error: "Invalid or empty JSON string from Snowflake" },
        { status: 500 }
      );
    }
    const { Success, Error_Message, Result_Data } = JSON.parse(json) as {
      Success: boolean;
      Error_Message: string[];
      Result_Data: Array<{
        CONSTANT_KEY: string;
        CONSTANT_VALUE: string;
        CONSTANT_TYPE: AllowedType;
        CONSTANT_PROTECTED: boolean;
        CONSTANT_DESCRIPTION: string;
        CONSTANT_IS_ACTIVE: boolean;
        LAST_MODIFIED_DATE: string;
        LAST_MODIFIED_BY: string;
      }>;
    };

    if (!Success) {
      return NextResponse.json(
        { success: false, error: Error_Message.join(", ") },
        { status: 500 }
      );
    }

    const constants: Constants = {};
    for (const row of Result_Data) {
      const {
        CONSTANT_KEY: key,
        CONSTANT_VALUE: rawValue,
        CONSTANT_TYPE: type,
        CONSTANT_PROTECTED: isProtected,
        CONSTANT_DESCRIPTION: description,
        CONSTANT_IS_ACTIVE: isActive,
        LAST_MODIFIED_DATE: lastModifiedDate,
        LAST_MODIFIED_BY: lastModifiedBy,
      } = row;

      // parse & coerce, will throw if invalid
      let value;
      try {
        value = coerceValue[type](rawValue);
      } catch (e: any) {
        // skip values that cannot be coerced, means incorrect type
        continue;
      }

      constants[key] = {
        type,
        value,
        protected: isProtected,
        isFallback: false,
        description,
        isActive,
        lastModifiedDate: lastModifiedDate,
        lastModifiedBy: lastModifiedBy,
      };
    }

    return NextResponse.json(
      { success: true, data: constants },
      { status: 200 }
    );
  } catch (error: any) {
    const message = error?.message || JSON.stringify(error) || "Unknown error";
    return NextResponse.json(
      {
        success: false,
        error: `Failed to fetch constants: ${error}`,
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const session = await getRequiredSession();
  if (!session.user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const constantInfo: ConstantFormData = await request.json();
  const payload = { ...constantInfo, Last_Modified_By: session.user.email };

  try {
    const resp = await callProcedure("PERFORM_SQL_SYSTEM_CONSTANTS", [
      "INSERT",
      JSON.stringify([payload]),
    ]);

    const json = Object.values(resp[0])[0] as string;
    const { Success, Error_Message, Result_Data } = JSON.parse(json);
    if (!Success) {
      return NextResponse.json(
        { success: false, error: Error_Message.join(", ") },
        { status: 400 }
      );
    }

    revalidateTag("system-constants");

    const returnData = {
      key: Result_Data[0].CONSTANT_KEY,
      value: Result_Data[0].CONSTANT_VALUE,
      description: Result_Data[0].CONSTANT_DESCRIPTION,
      type: Result_Data[0].CONSTANT_TYPE,
      protected: Result_Data[0].CONSTANT_PROTECTED,
      isActive: Result_Data[0].CONSTANT_IS_ACTIVE,
      lastModifiedDate: Result_Data[0].LAST_MODIFIED_DATE,
      lastModifiedBy: session.user.email,
    };

    return NextResponse.json(
      {
        success: true,
        data: returnData,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: `Failed to update constants: ${error}` },
      { status: 500 }
    );
  }
}
