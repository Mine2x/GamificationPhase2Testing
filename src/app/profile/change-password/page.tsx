import BackButton from "@/components/BackButton";
import React from "react";
import ClientChangePassword from "./ClientChangePassword";

function ChangePasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="max-w-5xl min-h-screen flex flex-col p-12 gap-8 w-full">
        <div>
          <BackButton />
        </div>
        <div className="mx-auto my-auto">
          <ClientChangePassword />
        </div>
      </div>
    </div>
  );
}

export default ChangePasswordPage;
