import { IUser, UserDTO } from "./user.types";

export const mapUser = (user: IUser): UserDTO => ({
  _id: user._id.toString(),
  fullName: user.fullName,
  email: user.email,
  mobile: user.mobile,
  isEmailVerified: user.isEmailVerified,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});