import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/store";
import { getProfile, updateProfile } from "./api";
import { profileQueryKeys } from "./queryKeys";

export const useProfile = () =>
  useQuery({ queryKey: profileQueryKeys.current(), queryFn: getProfile });

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (profile) => {
      useAuthStore.getState().setUser(profile.user);
      queryClient.setQueryData(profileQueryKeys.current(), profile);
    },
  });
};
