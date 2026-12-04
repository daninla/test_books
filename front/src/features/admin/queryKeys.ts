export const adminQueryKeys = {
  all: ["admin-users"] as const,
  lists: () => [...adminQueryKeys.all, "list"] as const,
  list: (params: { page: number; limit: number }) => [...adminQueryKeys.lists(), params] as const,
};
