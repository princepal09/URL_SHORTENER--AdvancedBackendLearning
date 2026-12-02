import { UserResponseType } from './auth.type.js';

export const toUserResponse = (user: UserResponseType) => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    isPro: user.isPro,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};
