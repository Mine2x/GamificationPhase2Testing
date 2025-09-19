"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import React from "react";
import { CreateMenuOptionProps } from "../types";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import {
  BookUser,
  Cog,
  HandCoinsIcon,
  Image,
  LayoutList,
  Award,
  LayoutGrid,
  PackagePlus,
  ShoppingCartIcon,
  UserCircle2,
  Users,
  LockKeyhole,
  LineChart,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType> = {
  Image: Image,
  ShoppingCartIcon: ShoppingCartIcon,
  Users: Users,
  BookUser: BookUser,
  HandCoinsIcon: HandCoinsIcon,
  Badge: Award,
  Category: LayoutGrid,
  LayoutList: LayoutList,
  UserCircle2: UserCircle2,
  Cog: Cog,
  PackagePlus: PackagePlus,
  Lock: LockKeyhole,
  LineChart: LineChart,
};

export default function CreateMenuOption({
  title,
  description,
  actionTitle,
  actionPath,
  icon,
}: CreateMenuOptionProps) {
  const router = useRouter();
  const handleNavigate = () => {
    router.push(actionPath);
  };
  const Icon = ICON_MAP[icon] || Image;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col flex-grow">
        {/* any other content you have here */}
        <div className="mt-auto">
          <Button
            className="hover:opacity-90 hover:cursor-pointer ease-in-out duration-200"
            onClick={handleNavigate}
          >
            <Icon />
            {actionTitle}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
