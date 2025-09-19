import React from "react";

export type TransactionItem = {
  USER_NAME: string;
  ITEM_NAME: string;
  ITEM_DESCRIPTION: string;
  ITEM_QUANTITY: number;
  TRANSACTION_DATE: string;
  TRANSACTION_DETAILS: string;
  LAST_MODIFIED_BY: string;
  LAST_MODIFIED_DATE: string;
  ITEM_TYPE: string;
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString + "Z");
  return isNaN(date.getTime())
    ? dateString
    : new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
        .format(date)
        .replace(/,/g, "");
};

const formatTransaction = (item: TransactionItem) => {
  var verb = "";

  if (item.ITEM_QUANTITY < 0) {
    if (item.ITEM_TYPE === "02_COIN") {
      verb = "Spent";
    } else if (item.ITEM_TYPE.startsWith("03_MARKET")) {
      verb = "Distributed";
    } else {
      verb = "Used";
    }
  } else {
    if (item.ITEM_TYPE === "02_COIN") {
      verb = "Gained";
    } else if (item.ITEM_TYPE.startsWith("03_MARKET")) {
      verb = "Redeemed";
    } else {
      verb = "Won";
    }
  }

  var to_return = `${verb} ${item.ITEM_DESCRIPTION}`;

  if (Math.abs(item.ITEM_QUANTITY) > 1) {
    to_return += ` (${Math.abs(item.ITEM_QUANTITY)})`;
  }

  return to_return;

}

export const TransactionCard = ({ transaction_item }: { transaction_item: TransactionItem }) => {
  return (
    <div
      key={transaction_item.TRANSACTION_DATE}
      className={`flex items-center p-4 border-b-gray-700 border-2 rounded-md justify-between m-1 ${
        transaction_item.ITEM_QUANTITY > 0 ? "bg-emerald-900/60" : "bg-red-900/50"
      }`} 
      // conditional formatting: green for gained, red for lost
    >
      <div className="text-center w-full">
        <p className="text-gray-300">{formatDate(transaction_item.TRANSACTION_DATE)}</p>
      </div>
      <div className="text-center w-full text-white">
        <p>{formatTransaction(transaction_item)}</p>
      </div>
    </div>
  );
};