"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import ServerImage from "@/components/ServerImage";
import { URL } from "@/lib/constants";

export type Product = {
  ITEM_NAME: string;
  ITEM_TYPE: string;
  ITEM_DESCRIPTION: string;
  ITEM_FILENAME: string;
  ITEM_MARKET_ITEM_NAME: string;
  ITEM_MARKET_VALUE: string;
  ITEM_IS_ACTIVE: boolean;
  LAST_MODIFIED_DATE: string;
  LAST_MODIFIED_BY: string;
};

export type UserItemsInfoItem = {
  ITEM_NAME: string;
  ITEM_DESCRIPTION: string;
  ITEM_QUANTITY: number;
  ITEM_FILENAME: string;
  ITEM_TYPE: string;
  LAST_MODIFIED_DATE: string;
  LAST_MODIFIED_BY: string;
  USER_NAME: string;
};

interface PurchaseButtonProps {
  product: Product;
  userinfo: { [key: string]: string };
  userItemsInfo: UserItemsInfoItem[];
  onPurchaseSuccess: (updateduserItemsInfo: UserItemsInfoItem[]) => void;
  fetchData: () => void;
  filename: string; // filename of success dialog
}

export const PurchaseButton: React.FC<PurchaseButtonProps> = ({
  product,
  userinfo,
  userItemsInfo,
  onPurchaseSuccess,
  fetchData,
  filename
}) => {
  const price = parseInt(product.ITEM_MARKET_VALUE, 10); // price of item
  const userCoinItem = userItemsInfo.find(
    (item) => item.ITEM_NAME === "SYSTEM_COIN"
  );
  const userCoins = userCoinItem?.ITEM_QUANTITY ?? 0; // user's coins
  const canAfford = userCoins >= price; // boolean to check whether user can click purchase button
  const router = useRouter();

  const [isPurchaseDialogOpen, setIsPurchaseDialogOpen] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false); // enables/disabled the purchase button

  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [successItemName, setSuccessItemName] = useState("");

  const handleConfirmPurchase = async () => {

    // this function

    if (!canAfford) {
      alert("Not enough coins!");
      return;
    }

    setIsPurchasing(true);

    // optimistically update the components to have the new coin + inventory balance (assume success)
    setTimeout(() => {
      setIsPurchaseDialogOpen(false);
      onPurchaseSuccess(newuserItemsInfo);
    }, 1000);

    // Save previous state for rollback
    const previoususerItemsInfo = [...userItemsInfo];

    // locally calculate new coins + inventory
    const newuserItemsInfo = userItemsInfo.map((item) => {
      if (item.ITEM_NAME === "SYSTEM_COIN") {
        return { ...item, ITEM_QUANTITY: item.ITEM_QUANTITY - price };
      }
      if (item.ITEM_NAME === product.ITEM_NAME) {
        return { ...item, ITEM_QUANTITY: item.ITEM_QUANTITY + 1 };
      }
      return item;
    });

    // If product not found in inventory, add it with quantity 1
    if (!userItemsInfo.find((item) => item.ITEM_NAME === product.ITEM_NAME)) {
      newuserItemsInfo.push({
        ITEM_NAME: product.ITEM_NAME,
        ITEM_DESCRIPTION: product.ITEM_DESCRIPTION,
        ITEM_QUANTITY: 1,
        ITEM_FILENAME: product.ITEM_FILENAME,
        ITEM_TYPE: product.ITEM_TYPE,
        LAST_MODIFIED_DATE: new Date().toISOString(),
        LAST_MODIFIED_BY: userinfo.email,
        USER_NAME: userinfo.email,
      });
    }

    // Call API
    const res = await fetch(`/api/snowflake/marketplace?type=purchase`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        Sqldata: [
          {
            User_Name: userinfo.email,
            Item_Name: product.ITEM_NAME,
            Item_Quantity: 1,
            Transaction_Details: "MARKETPLACE",
          },
        ],
      }),
    });

    const response = await res.json();

    setIsPurchasing(false);

    // ONLY IF snowflake returns successful transaction
    if (response.result?.Success) {
      // display success msg
      setSuccessItemName(product.ITEM_DESCRIPTION);
      setShowSuccessDialog(true);

      // send email to marketplace admins
      const emailRes = await fetch(
        `/api/emails/send-marketplace-purchase-email`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userinfo: userinfo,
            product: product    
          }),
        }
      );
    } else {
      toast.error(
        "Purchase failed. " + (response.result?.Error_Message?.join(", ") || "")
      );
      onPurchaseSuccess(previoususerItemsInfo); // rollback if failure
    }

    // re-fetch information from snowflake
    // if all is well then the calculated coins/inventory matches the new coins/inventory fetched from snowflake
    fetchData();
  };

  return (
    <>
      <button
        className={`mt-3 px-4 py-2 rounded text-white ${
          canAfford
            ? "bg-blue-500 hover:bg-blue-600"
            : "bg-gray-400 cursor-not-allowed"
        }`}
        onClick={() => setIsPurchaseDialogOpen(true)}
        disabled={!canAfford}
      >
        Buy Now
      </button>

        {/* purchase dialog */}
      <Dialog open={isPurchaseDialogOpen} onOpenChange={setIsPurchaseDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Purchase</DialogTitle>
            <br></br>
            <DialogDescription>
              Are you sure you want to buy <strong>{product.ITEM_DESCRIPTION}</strong> for <strong>{price} coins</strong>?
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 flex justify-end gap-2">
            <DialogClose asChild>
              <button disabled={isPurchasing} className="px-4 py-2 rounded bg-gray-500 hover:bg-gray-400 text-white">
                Cancel
              </button>
            </DialogClose>

            <button
              onClick={handleConfirmPurchase}
              disabled={isPurchasing}
              className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-600"
            >
              {isPurchasing ? "Purchasing..." : "Confirm"}
            </button>
          </div>
        </DialogContent>
      </Dialog>

        {/* success dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent
          className="p-0 bg-transparent shadow-none border-none max-w-fit"
          showCloseButton={false}
        >
          <div className="relative">
            <ServerImage
              filename={filename}
              dir="items"
              alt="bckground"
              className=""
            />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] text-center pointer-events-none">
              <div className="flex flex-col items-center gap-4 text-gray-800 pointer-events-auto">
                <DialogHeader className="items-center">
                  <DialogTitle className="text-2xl font-bold drop-shadow-md mt-6">
                    Purchase successful!
                  </DialogTitle>

                  <DialogDescription className="mt-8 drop-shadow-md text-base text-gray-800 text-center w-3/4 mx-auto">
                    You have successfully redeemed{" "}
                    <strong>{successItemName}</strong> 🎉
                  </DialogDescription>
                </DialogHeader>

                <DialogFooter>
                  <DialogClose asChild>
                    <button className="px-4 py-2 rounded bg-blue-500 hover:bg-blue-600 text-white">
                      Close
                    </button>
                  </DialogClose>
                </DialogFooter>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

// export default PurchaseButton;
