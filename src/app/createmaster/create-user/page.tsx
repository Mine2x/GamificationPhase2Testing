import { getRequiredSession } from "@/lib/session";
import React from "react";
import CreateUserClient from "./components/CreateUserClient";
import BackButton from "@/components/BackButton";

async function CreateUserPage() {
  const session = await getRequiredSession();

  return (
    <div className="min-h-screen flex flex-col overflow-hidden">
      {/* BackButton */}
      <div className="flex w-full p-8">
        <div className="flex-1 flex items-start">
          <BackButton />
        </div>
      </div>

      <CreateUserClient user={session.user} />
    </div>
  );
}

export default CreateUserPage;
