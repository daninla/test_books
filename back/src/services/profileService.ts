import createHttpError from "http-errors";
import { Book, User } from "../db/models/index.js";
import type { UpdateProfileInput } from "../utils/schemas/profileSchema.js";
import { toPublicUser } from "../utils/serializers/userSerializer.js";

const getUserOrThrow = async (userId: number) => {
  const user = await User.findByPk(userId);
  if (!user) throw createHttpError(404, "Користувача не знайдено");
  return user;
};

const serializeProfile = async (user: User) => ({
  user: toPublicUser(user),
  bookCount: await Book.count({ where: { ownerId: user.id } }),
});

export const getProfile = async (userId: number) =>
  serializeProfile(await getUserOrThrow(userId));

export const updateProfile = async (userId: number, input: UpdateProfileInput) => {
  const user = await getUserOrThrow(userId);
  await user.update(input);
  return serializeProfile(user);
};
