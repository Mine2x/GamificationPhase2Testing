import { getRequiredSession } from "@/lib/session";
import { callProcedure } from "@/lib/snowflake";
import { ConstantInfo, validateValue } from "@/types/constant";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { is } from "node_modules/cypress/types/bluebird";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params;
  const session = await getRequiredSession();

  let body: Partial<ConstantInfo>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  if (body.value == null) {
    return NextResponse.json(
      { success: false, error: "Missing constant value" },
      { status: 400 }
    );
  }

  if (body.type == null) {
    return NextResponse.json(
      { success: false, error: "Missing constant type" },
      { status: 400 }
    );
  }

  // check that body.value is of type body.type
  const validation = validateValue(String(body.value), body.type);
  if (!validation.success) {
    return NextResponse.json(
      { success: false, error: validation.error },
      { status: 400 }
    );
  }

  const payload = {
    Constant_Key: key,
    Constant_Value: body.value,
    Constant_Description: body.description,
    Constant_Type: body.type,
    Constant_Protected: body.protected ? 1 : 0,
    Constant_Is_Active: body.isActive ? 1 : 0,
    Last_Modified_Date: body.lastModifiedDate,
    Last_Modified_By: session.user.email,
  };

  try {
    // Call the stored procedure
    const procName = "PERFORM_SQL_SYSTEM_CONSTANTS";
    const raw = await callProcedure(procName, [
      "UPDATE",
      JSON.stringify([payload]),
    ]);

    // procedure returns a single‐row, single‐column JSON string
    const json = Object.values(raw[0])[0] as string;
    const { Success, Error_Message, Result_Data } = JSON.parse(json);

    if (!Success) {
      return NextResponse.json(
        { success: false, error: Error_Message.join(", ") },
        { status: 500 }
      );
    }

    // Invalidate the constants cache so future requests see the update
    // (this will cause getSystemConstants() to re‐fetch from the DB)
    revalidateTag("system-constants");

    const returnData = {
      value: Result_Data[0].CONSTANT_VALUE,
      description: Result_Data[0].CONSTANT_DESCRIPTION,
      type: Result_Data[0].CONSTANT_TYPE,
      protected: Result_Data[0].CONSTANT_PROTECTED,
      isActive: Result_Data[0].CONSTANT_IS_ACTIVE,
      lastModifiedDate: Result_Data[0].LAST_MODIFIED_DATE,
      lastModifiedBy: session.user.email,
    };

    return NextResponse.json(
      { success: true, data: returnData },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("Error updating constant:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Unknown error" },
      { status: 500 }
    );
  }
}
