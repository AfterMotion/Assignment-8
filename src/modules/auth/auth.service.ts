import bcrypt from "bcryptjs";
import httpStatus from "http-status";
import { env } from "../../config/env";
import { safeUserSelect } from "../../constants/prismaSelects";
import { AppError } from "../../errors/AppError";
import { prisma } from "../../lib/prisma";
import { signAccessToken } from "../../utils/jwt";
import { LoginInput, RegisterInput } from "./auth.validation";

/**
 * Registers a user and corresponding profile inside a single database transaction.
 */
const registerUser = async (payload: RegisterInput) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: payload.email },
    select: { id: true },
  });

  if (existingUser) {
    throw new AppError(
      httpStatus.CONFLICT,
      "An account with this email already exists."
    );
  }

  const hashedPassword = await bcrypt.hash(payload.password, env.bcryptSaltRounds);

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: payload.name,
        email: payload.email,
        password: hashedPassword,
      },
      select: safeUserSelect,
    });

    const profile = await tx.userProfile.create({
      data: {
        userId: user.id,
        bio: payload.profile.bio,
        age: payload.profile.age,
      },
    });

    return {
      ...user,
      profile,
    };
  });

  return result;
};

/**
 * Authenticates a user with email and password and issues a signed JWT access token.
 */
const loginUser = async (payload: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: { email: payload.email },
  });

  if (!user) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Invalid email or password.");
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.password);

  if (!isPasswordValid) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Invalid email or password.");
  }

  const token = signAccessToken({
    id: user.id,
    email: user.email,
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    token,
  };
};

export const AuthService = {
  registerUser,
  loginUser,
};
