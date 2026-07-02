import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../users/user.model';
import { RefreshToken } from './auth.model';
import { Role } from '../roles/role.model';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../../shared/helpers/jwt';
import { ConflictError, UnauthorizedError, NotFoundError } from '../../shared/errors';
import { ROLES } from '../../shared/constants/roles';
import { env } from '../../config/environment';
import { Op } from 'sequelize';

function generateTokenId(): string {
  return uuidv4();
}

export async function registerUser(data: {
  name: string;
  lastname: string;
  email: string;
  password: string;
  phone?: string;
}) {
  const existing = await User.findOne({ where: { email: data.email } });
  if (existing) {
    throw new ConflictError('Email already registered');
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const user = await User.create({
    roleId: ROLES.USER,
    name: data.name,
    lastname: data.lastname,
    email: data.email,
    password: hashedPassword,
    phone: data.phone || null,
  });

  const { password: _, ...userWithoutPassword } = user.toJSON();

  return userWithoutPassword;
}

export async function loginUser(email: string, password: string) {
  const user = await User.findOne({
    where: { email, deletedAt: null },
    include: [{ model: Role, as: 'role', attributes: ['id', 'name'] }],
  });

  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const tokenId = generateTokenId();
  const payload = { userId: user.id, roleId: user.roleId };

  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken({ ...payload, tokenId } as any);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await RefreshToken.create({
    userId: user.id,
    token: refreshToken,
    expiresAt,
  });

  const { password: _, ...userWithoutPassword } = user.toJSON();

  return {
    user: userWithoutPassword,
    accessToken,
    refreshToken,
  };
}

export async function refreshAccessToken(refreshToken: string) {
  let payload: any;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new UnauthorizedError('Invalid refresh token');
  }

  const storedToken = await RefreshToken.findOne({
    where: {
      token: refreshToken,
      userId: payload.userId,
      expiresAt: { [Op.gt]: new Date() },
    },
  });

  if (!storedToken) {
    throw new UnauthorizedError('Refresh token not found or expired');
  }

  const user = await User.findByPk(payload.userId, {
    attributes: ['id', 'roleId', 'deletedAt'],
  });

  if (!user || user.deletedAt) {
    throw new UnauthorizedError('User not found or deactivated');
  }

  const newPayload = { userId: user.id, roleId: user.roleId };
  const newAccessToken = signAccessToken(newPayload);

  return { accessToken: newAccessToken };
}

export async function logoutUser(refreshToken: string) {
  const deleted = await RefreshToken.destroy({
    where: { token: refreshToken },
  });

  if (deleted === 0) {
    throw new NotFoundError('Refresh token not found');
  }
}

export async function getProfile(userId: number) {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ['password'] },
    include: [{ model: Role, as: 'role', attributes: ['id', 'name'] }],
  });

  if (!user) {
    throw new NotFoundError('User not found');
  }

  return user;
}
