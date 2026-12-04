import bcrypt from "bcrypt";
import createHttpError from "http-errors";
import { BCRYPT_SALT_ROUNDS } from "../constants/security.js";
import { User } from "../db/models/User.js";
import type {
  CreateUserInput,
  UpdateUserInput,
} from "../utils/schemas/userSchema.js";
import { toPublicUser } from "../utils/serializers/userSerializer.js";
const publicAttributes = [
  "id",
  "name",
  "email",
  "role",
  "avatarUrl",
  "createdAt",
  "updatedAt",
] as const;

export const listUsers = async (page: number, limit: number) => {
  const { count, rows } = await User.findAndCountAll({
    attributes: [...publicAttributes],
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
  });

  return {
    users: rows.map(toPublicUser),
    pagination: {
      page,
      limit,
      totalItems: count,
      totalPages: Math.ceil(count / limit),
    },
  };
};

export const getUserById = async (id: number) => {
  const user = await User.findByPk(id, { attributes: [...publicAttributes] });

  if (!user) {
    throw createHttpError(404, "Користувача не знайдено");
  }

  return toPublicUser(user);
};

export const createUser = async (input: CreateUserInput) => {
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: input.role,
    avatarUrl: input.avatarUrl ?? null,
  });

  return toPublicUser(user);
};

export const updateUser = async (id: number, input: UpdateUserInput) => {
  const user = await User.findByPk(id);

  if (!user) {
    throw createHttpError(404, "Користувача не знайдено");
  }

  const changes: {
    name?: string;
    email?: string;
    role?: User["role"];
    avatarUrl?: string | null;
    passwordHash?: string;
  } = {};

  if (input.name !== undefined) changes.name = input.name;
  if (input.email !== undefined) changes.email = input.email;
  if (input.role !== undefined) changes.role = input.role;
  if (input.avatarUrl !== undefined) changes.avatarUrl = input.avatarUrl;
  if (input.password !== undefined) {
    changes.passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  }

  await user.update(changes);
  return toPublicUser(user);
};

export const deleteUser = async (id: number): Promise<void> => {
  const user = await User.findByPk(id);

  if (!user) {
    throw createHttpError(404, "Користувача не знайдено");
  }

  await user.destroy();
};
