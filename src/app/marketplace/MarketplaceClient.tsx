"use client";

import React, { useEffect, useState } from "react";
import BackHomeButton from "@/components/backhomebutton";
import { PurchaseButton, Product, UserItemsInfoItem } from "./PurchaseButton";
import { TransactionItem } from "./TransactionCard";
import InventoryAndTransactionView from "./InventoryAndTransactionView";
import ServerImage from "@/components/ServerImage";
import { Server } from "lucide-react";

export default function MarketplaceClient({ filenames, userinfo }: { filenames: { [key: string]: string }, userinfo: { [key: string]: string } }) {
  const [products, setProducts] = useState<Product[]>([]); 
  const [userItemsInfo, setUserItemsInfo] = useState<UserItemsInfoItem[]>([]);
  const [transactionHistory, setTransactionHistory] = useState<
    TransactionItem[]
  >([]);
  const [loading, setLoading] = useState(true);

  async function fetchData() {
    try {
      // Fetch products
      const resProducts = await fetch(
        `/api/snowflake/marketplace?type=get_items`
      );
      const jsonProducts = await resProducts.json();
      const dataProducts = JSON.parse(jsonProducts.data) || [];
      const productsData: Product[] = dataProducts.Result_Data
        .filter((item: Product) => item.ITEM_IS_ACTIVE) // filters to only active products
        .sort((a: Product, b: Product) => a.ITEM_NAME.localeCompare(b.ITEM_NAME)) // sorts by product name (the primary key eg MARKET_ITEM_01)
        .reduce((acc: Product[], item: Product, index: number) => {
          return index % 2 === 0 ? [item, ...acc] : [...acc, item] ; // arranges the array
        }, []);

      setProducts(productsData);

      // Fetch users inventory info
      const resUserItemsInfo = await fetch(
        `/api/snowflake/marketplace?type=get_userinventoryinformation&email=${userinfo.email}`
      );
      const jsonUserItemsInfo = await resUserItemsInfo.json();
      const dataUserItemsInfo = JSON.parse(jsonUserItemsInfo.data) || [];
      setUserItemsInfo(dataUserItemsInfo.Result_Data);

      // Fetch users transaction history
      const resTransactions = await fetch(
        `/api/snowflake/marketplace?type=get_transactions&email=${userinfo.email}`
      );
      const jsonTransactions = await resTransactions.json();
      const dataTransactions = JSON.parse(jsonTransactions.data) || [];
      setTransactionHistory(
        dataTransactions.Result_Data.filter(
          (item: TransactionItem) => item.ITEM_QUANTITY !== 0 // filters to only nonzero transactions
        )
      );

    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, [userinfo]);

  if (loading) {
    return <div>Loading...</div>;
  }

  const user_coin_item = 
  // grab coins item
  userItemsInfo.find((item) => item.ITEM_TYPE === "02_COIN")  || 
  // if the user has no coins item in inventory, give them a temporary 0 coins item
    {
    ITEM_NAME: "SYSTEM_COIN",
    ITEM_DESCRIPTION: "SYSTEM COIN",
    ITEM_QUANTITY: 0,
    ITEM_FILENAME: "SYSTEM_COIN.PNG",
    ITEM_TYPE: "02_COIN",
    LAST_MODIFIED_DATE: "",
    LAST_MODIFIED_BY: userinfo.email,
    USER_NAME: userinfo.email
  };

  const user_exp_item = 
  // grab exp item
  userItemsInfo.find((item) => item.ITEM_TYPE === "01_EXPERIENCE")  ||
  // if the user has no experience item in inventory, give them a temporary 0 exp item
    {
    ITEM_NAME: "SYSTEM_EXPERIENCE",
    ITEM_DESCRIPTION: "SYSTEM EXPERIENCE",
    ITEM_QUANTITY: 0,
    ITEM_FILENAME: "SYSTEM_EXPERIENCE.PNG",
    ITEM_TYPE: "01_EXPERIENCE",
    LAST_MODIFIED_DATE: "",
    LAST_MODIFIED_BY: userinfo.email,
    USER_NAME: userinfo.email
  };

  const user_inventory_items = userItemsInfo.filter(
    (item) => item.ITEM_TYPE === "03_MARKET" // grab all market items to display in inventory 
  );

  function onPurchaseSuccess(updatedUserItemsInfo: UserItemsInfoItem[]) {
    setUserItemsInfo(updatedUserItemsInfo);
  }

  return (
    <div
      className="flex h-screen bg-[length:50%_auto] bg-top bg-repeat-x"
      style={{ backgroundImage: `url('/api/assets/${filenames.pendant}?dir=items')` }}
    >

        {/* left side of screen */}
        <div className="flex-1 p-6 grid grid-cols-7 grid-rows-11 gap-4">
            
            <div> <BackHomeButton /> </div>

            <div className="col-span-3 col-start-3">
                <h1 className="text-5xl font-bold mb-6 border-2 border-blue-300 bg-gray-800/50 text-white px-4 py-2 rounded-md w-fit">
                  Marketplace
                </h1>
            </div>

            {/* COINS */}
            <div className="col-span-2 col-start-2 row-start-3 rounded-xl border-2 border-blue-300 bg-gray-800/50 text-white flex items-center justify-center space-x-2 ">
                <ServerImage
                  filename={user_coin_item?.ITEM_FILENAME}
                  dir="items"
                  alt="coin img"
                  className="h-[50px] w-[50px]"
                />
                <p className="text-xl font-semibold  ">Coins</p>
            </div>
            <div className="col-span-2 row-span-2 col-start-2 row-start-4 rounded-xl border-2 border-blue-300 bg-gray-800/50 text-white flex flex-col justify-center items-center text-center">
                <p className="text-4xl font-semibold  ">{user_coin_item?.ITEM_QUANTITY || 0}</p>
            </div>

            {/* EXPERIENCE */}
            <div className="col-span-2 col-start-5 row-start-3 rounded-xl border-2 border-blue-300 bg-gray-800/50 text-white flex items-center justify-center space-x-2">
                <ServerImage
                  filename={user_exp_item?.ITEM_FILENAME}
                  dir="items"
                  alt="exp img"
                  className="h-[50px] w-[50px]"
                />
                <p className="text-xl font-semibold  ">XP</p> 
            </div>
            <div className="col-span-2 row-span-2 col-start-5 row-start-4 rounded-xl border-2 border-blue-300 bg-gray-800/50 text-white flex flex-col justify-center items-center text-center">
                <p className="text-4xl font-semibold  ">{user_exp_item?.ITEM_QUANTITY || 0}</p>
            </div>
            
            {/* INVENTORY */}
            <div className="col-span-5 row-span-6 col-start-2 row-start-6 flex flex-col space-y-2 h-full min-h-0">

              <InventoryAndTransactionView 
              transactionHistory={transactionHistory}
              user_inventory_items={user_inventory_items}
              />

            </div>
        </div>

        {/* right side of screen */}
        <div
          className="w-[60%] bg-contain bg-no-repeat bg-right h-full grid grid-cols-5 grid-rows-15"
          style={{
            backgroundImage: `url('/api/assets/${filenames.marketStall}?dir=items')`,
          }}
        >
          <div
            className={`col-span-3 row-span-5 col-start-2 row-start-6 grid grid-cols-${products.length}`} // variable number of columns so that the products always appear in a row
          >
            {products.map((product) => (
              <div
                key={product.ITEM_NAME}
                className="flex items-center p-1"
              >
                <div className="flex-1 flex flex-col justify-between items-center text-white h-full">
                  <div className="flex flex-col justify-end items-center h-full"> 

                  {/* coin with price inside */}
                    <div
                      className="relative h-[50px] w-[50px] flex items-center justify-center text-black text-2xl font-bold"
                      style={{
                        backgroundImage: `url(/api/assets/${user_coin_item.ITEM_FILENAME}?dir=items)`,
                        backgroundSize: 'contain',
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'center',
                      }}
                    >
                      {product.ITEM_MARKET_VALUE}
                    </div>

                  {/* product */}
                    <ServerImage
                      filename={product.ITEM_FILENAME}
                      dir="items"
                      alt="alt text"
                      className=""
                    />
                  </div>

                  {/* purchase button */}
                  <PurchaseButton
                    product={product}
                    userinfo={userinfo}
                    userItemsInfo={userItemsInfo}
                    onPurchaseSuccess={onPurchaseSuccess}
                    fetchData={fetchData}
                    filename={filenames.redeem}
                  />
                </div>

              </div>
            ))}
          </div>
        </div>
      </div>
  );
}
