import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";

export interface AuthTokenPayload {
  id: string;
  email: string;
}

/**
 * Signs a JWT access token containing the user identifier and email.
 */
export const signAccessToken = (payload: AuthTokenPayload): string => {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
  };
  return jwt.sign(payload, env.jwtSecret, options);
};

/**
 * Verifies a JWT access token and returns its decoded payload.
 */
export const verifyAccessToken = (token: string): AuthTokenPayload => {
  return jwt.verify(token, env.jwtSecret) as AuthTokenPayload;
};
