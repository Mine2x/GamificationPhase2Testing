import { Avatar } from "@/types/avatar";
import { useQuery } from "@tanstack/react-query";

export const useAvatars = () => {
  return useQuery<Avatar[]>({
    queryKey: ["avatars"],
    queryFn: async () => {
      const response = await fetch(`/api/assets/list?dir=avatars`);
      return response.json();
    },
    staleTime: 1 * 60 * 1000,
  });
};
