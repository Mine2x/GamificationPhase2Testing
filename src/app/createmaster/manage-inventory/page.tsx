import BackButton from "@/components/BackButton";
import React from "react";
import ManageInventoryClient from "./components/ManageInventoryClient";

async function ManageInventoryPage() {
  return (
    <div className="min-h-screen p-12 flex flex-col gap-12">
      <div className="max-w-5xl mx-auto w-full flex flex-col gap-4">
        <div className="mb-4">
          <BackButton />
        </div>
        <div className="max-w-5xl mx-auto w-full flex flex-col gap-8">
          <section id="manage-inventory">
            <ManageInventoryClient />
          </section>
        </div>
      </div>
    </div>
  );
}

export default ManageInventoryPage;
