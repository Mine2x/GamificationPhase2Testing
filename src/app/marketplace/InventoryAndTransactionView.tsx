import React, { useMemo, useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { TransactionCard, TransactionItem } from "./TransactionCard";
import ServerImage from "@/components/ServerImage";

function formatCategory(cat: string) {
  const word = cat.split("_")[1].toLowerCase();
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export default function InventoryAndTransactionView({
  transactionHistory,
  user_inventory_items,
}: {
  transactionHistory: TransactionItem[];
  user_inventory_items: any[]; // type appropriately
}) {
  const [selectedTab, setSelectedTab] = useState("inventory");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);

  const allTypes = useMemo(() => {
    const types = new Set(transactionHistory.map((t) => t.ITEM_TYPE));
    return Array.from(types);
  }, [transactionHistory]);

  const toggleType = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const clearFilters = () => setSelectedTypes([]);

  const filteredTransactions = useMemo(() => {
    if (selectedTypes.length === 0) return transactionHistory;
    return transactionHistory.filter((t) => selectedTypes.includes(t.ITEM_TYPE));
  }, [selectedTypes, transactionHistory]);

  return (
    <div className="relative h-full flex flex-col min-h-0">
      {selectedTab === "transaction" && (
        <div className="absolute right-4 top-2 z-10">
          <TransactionFilterPopup
            allTypes={allTypes}
            selectedTypes={selectedTypes}
            toggleType={toggleType}
            clearFilters={clearFilters}
          />
        </div>
      )}

      <Tabs
        defaultValue="inventory"
        value={selectedTab}
        onValueChange={setSelectedTab}
        className="flex flex-col h-full min-h-0"
      >
        <TabsList className="mb-2 mx-auto bg-black">
          <TabsTrigger value="inventory" className="data-[state=active]:!bg-neutral-300/50">
            <p className="text-lg text-white">Inventory</p>
          </TabsTrigger>
          <TabsTrigger value="transaction" className="data-[state=active]:!bg-neutral-300/50">
            <p className="text-lg text-white">Transaction History</p>
          </TabsTrigger>
        </TabsList>

        {/* <TabsContent value="inventory" className="flex-1 min-h-0 flex flex-col">
          <div className="flex-1 overflow-y-auto rounded-xl border-2 border-blue-300 grid grid-cols-2 p-2">
            {user_inventory_items.map((inventory_item) => (
              <div
                key={inventory_item.ITEM_NAME}
                className="flex items-center p-5 border-2 border-gray-700 bg-gray-800/50 text-white rounded-md justify-center m-1"
              >
                <ServerImage
                  filename={inventory_item.ITEM_FILENAME}
                  dir="items"
                  alt="inventory img"
                  className=""
                />
                <div className="ml-4 w-12 text-right  ">{inventory_item.ITEM_QUANTITY}</div>
              </div>
            ))}
          </div>
        </TabsContent> */}

        <TabsContent value="inventory" className="flex-1 min-h-0 flex flex-col">
          <div className="flex-1 overflow-y-auto rounded-xl border-2 border-blue-300 grid grid-cols-2 p-2">
            {user_inventory_items.length % 2 === 1 && (
              <div
                key={user_inventory_items[0].ITEM_NAME}
                className="col-span-2 flex items-center p-5 border-2 border-gray-700 bg-gray-800/50 text-white rounded-md justify-center m-1"
              >
                <ServerImage
                  filename={user_inventory_items[0].ITEM_FILENAME}
                  dir="items"
                  alt="inventory img"
                  className=""
                />
                <div className="ml-4 w-12 text-right">{user_inventory_items[0].ITEM_QUANTITY}</div>
              </div>
            )}
            {(user_inventory_items.length % 2 === 0
              ? user_inventory_items
              : user_inventory_items.slice(1)
            ).map((inventory_item) => (
              <div
                key={inventory_item.ITEM_NAME}
                className="flex items-center p-5 border-2 border-gray-700 bg-gray-800/50 text-white rounded-md justify-center m-1"
              >
                <ServerImage
                  filename={inventory_item.ITEM_FILENAME}
                  dir="items"
                  alt="inventory img"
                  className=""
                />
                <div className="ml-4 w-12 text-right">{inventory_item.ITEM_QUANTITY}</div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="transaction" className="flex-1 min-h-0 flex flex-col">
          <div className="flex-1 overflow-y-auto rounded-xl border-2 border-blue-300   p-2">
            <TransactionList transactionHistory={filteredTransactions} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TransactionList({ transactionHistory }: { transactionHistory: TransactionItem[] }) {
  return (
    <div className="flex flex-col flex-1 min-h-0">
      {transactionHistory.map((transaction_item, index) => (
        <TransactionCard
          key={index}
          transaction_item={transaction_item}
        />
      ))}
    </div>
  );
}

function TransactionFilterPopup({
  allTypes,
  selectedTypes,
  toggleType,
  clearFilters,
}: {
  allTypes: string[];
  selectedTypes: string[];
  toggleType: (type: string) => void;
  clearFilters: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="px-3 py-1 bg-blue-400 text-white rounded-md border hover:bg-blue-500"
      >
        Filters
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white border rounded-md shadow-lg z-50 p-3 space-y-2">
          {allTypes.map((type) => (
            <button
              key={type}
              onClick={() => toggleType(type)}
              className={`w-full text-left px-3 py-1 rounded ${
                selectedTypes.includes(type)
                  ? "bg-blue-400 text-white hover:bg-blue-500"
                  : "bg-gray-200 text-black hover:bg-gray-300"
              }`}
            >
              {formatCategory(type)}
            </button>
          ))}
          {selectedTypes.length > 0 && (
            <button
              onClick={clearFilters}
              className="w-full text-center px-3 py-1 mt-2 bg-red-400 hover:bg-red-500 text-white rounded"
            >
              Clear Filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
