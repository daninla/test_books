import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createUser, deleteUser, getUsers, updateUser } from "./api";
import { adminQueryKeys } from "./queryKeys";

export const useUsers = (params: { page: number; limit: number }) =>
  useQuery({
    queryKey: adminQueryKeys.list(params),
    queryFn: () => getUsers(params),
    placeholderData: keepPreviousData,
  });

const useInvalidateUsers = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: adminQueryKeys.all });
};

export const useCreateUser = () => {
  const invalidateUsers = useInvalidateUsers();
  return useMutation({ mutationFn: createUser, onSuccess: invalidateUsers });
};

export const useUpdateUser = () => {
  const invalidateUsers = useInvalidateUsers();
  return useMutation({ mutationFn: updateUser, onSuccess: invalidateUsers });
};

export const useDeleteUser = () => {
  const invalidateUsers = useInvalidateUsers();
  return useMutation({ mutationFn: deleteUser, onSuccess: invalidateUsers });
};
