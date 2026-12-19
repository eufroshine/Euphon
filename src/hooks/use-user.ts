import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";

export function useUser() {
  return useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const { data } = await createClient().auth.getUser();
      return data.user;
    },
    staleTime: 60_000,
  });
}
