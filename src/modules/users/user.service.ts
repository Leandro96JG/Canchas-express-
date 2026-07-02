import bcrypt from 'bcryptjs';
import { User } from './user.model';
import { Role } from '../roles/role.model';
import { NotFoundError, ConflictError, UnauthorizedError } from '../../shared/errors';
import { getPaginationParams, getPaginationMeta } from '../../shared/helpers/pagination';

export async function listUsers(page?: string, limit?: string) {
  const pagination = getPaginationParams(page, limit);

  const { rows, count } = await User.findAndCountAll({
    attributes: { exclude: ['password'] },
    include: [{ model: Role, as: 'role', attributes: ['id', 'name'] }],
    limit: pagination.limit,
    offset: pagination.offset,
    order: [['created_at', 'DESC']],
  });

  return {
    items: rows,
    pagination: getPaginationMeta(count, pagination),
  };
}

export async function getUserById(id: number) {
  const user = await User.findByPk(id, {
    attributes: { exclude: ['password'] },
    include: [{ model: Role, as: 'role', attributes: ['id', 'name'] }],
  });

  if (!user) {
    throw new NotFoundError('User not found');
  }

  return user;
}

export async function updateUser(id: number, data: { name?: string; lastname?: string; phone?: string }) {
  const user = await User.findByPk(id);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  await user.update(data);

  const { password: _, ...updatedUser } = user.toJSON();
  return updatedUser;
}

export async function changePassword(id: number, currentPassword: string, newPassword: string) {
  const user = await User.findByPk(id);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  const isValid = await bcrypt.compare(currentPassword, user.password);
  if (!isValid) {
    throw new UnauthorizedError('Current password is incorrect');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await user.update({ password: hashedPassword });
}

export async function deleteUser(id: number) {
  const user = await User.findByPk(id);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  await user.destroy();
}
