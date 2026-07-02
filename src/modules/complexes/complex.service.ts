import { SportsComplex } from './complex.model';
import { ComplexImage } from './complexImage.model';
import { BusinessHour } from './businessHour.model';
import { ScheduleException } from './scheduleException.model';
import { Amenity } from './amenity.model';
import { ComplexAmenity } from './complexAmenity.model';
import { ComplexEmployee } from './complexEmployee.model';
import { User } from '../users/user.model';
import { NotFoundError } from '../../shared/errors';
import { getPaginationParams, getPaginationMeta } from '../../shared/helpers/pagination';

export async function listComplexes(page?: string, limit?: string, ownerId?: number) {
  const pagination = getPaginationParams(page, limit);
  const where: any = {};
  if (ownerId) where.ownerId = ownerId;

  const { rows, count } = await SportsComplex.findAndCountAll({
    where,
    include: [
      { model: ComplexImage, as: 'images', limit: 1, where: { is_cover: true }, required: false },
      { model: Amenity, as: 'amenities', attributes: ['id', 'name'], through: { attributes: [] } },
    ],
    limit: pagination.limit,
    offset: pagination.offset,
    order: [['created_at', 'DESC']],
  });

  return {
    items: rows,
    pagination: getPaginationMeta(count, pagination),
  };
}

export async function getComplexById(id: number) {
  const complex = await SportsComplex.findByPk(id, {
    include: [
      { model: ComplexImage, as: 'images' },
      { model: BusinessHour, as: 'businessHours' },
      { model: ScheduleException, as: 'scheduleExceptions' },
      { model: Amenity, as: 'amenities', through: { attributes: [] } },
      {
        model: ComplexEmployee, as: 'employees',
        include: [{ model: User, as: 'user', attributes: ['id', 'name', 'lastname', 'email'] }],
      },
    ],
  });

  if (!complex) {
    throw new NotFoundError('Complex not found');
  }

  return complex;
}

export async function createComplex(data: any, ownerId: number) {
  const complex = await SportsComplex.create({ ...data, ownerId });
  return complex;
}

export async function updateComplex(id: number, data: any) {
  const complex = await SportsComplex.findByPk(id);
  if (!complex) {
    throw new NotFoundError('Complex not found');
  }

  await complex.update(data);
  return complex;
}

export async function deleteComplex(id: number) {
  const complex = await SportsComplex.findByPk(id);
  if (!complex) {
    throw new NotFoundError('Complex not found');
  }

  await complex.destroy();
}

export async function setBusinessHours(complexId: number, hours: any[]) {
  const complex = await SportsComplex.findByPk(complexId);
  if (!complex) {
    throw new NotFoundError('Complex not found');
  }

  await BusinessHour.destroy({ where: { complexId } });
  const created = await BusinessHour.bulkCreate(
    hours.map((h) => ({ complexId, ...h }))
  );
  return created;
}

export async function getBusinessHours(complexId: number) {
  return BusinessHour.findAll({ where: { complexId } });
}

export async function addScheduleException(complexId: number, data: any) {
  const complex = await SportsComplex.findByPk(complexId);
  if (!complex) {
    throw new NotFoundError('Complex not found');
  }

  return ScheduleException.create({ complexId, ...data });
}

export async function getScheduleExceptions(complexId: number) {
  return ScheduleException.findAll({ where: { complexId } });
}

export async function deleteScheduleException(id: number) {
  const exception = await ScheduleException.findByPk(id);
  if (!exception) {
    throw new NotFoundError('Schedule exception not found');
  }
  await exception.destroy();
}

export async function setAmenities(complexId: number, amenityIds: number[]) {
  const complex = await SportsComplex.findByPk(complexId);
  if (!complex) {
    throw new NotFoundError('Complex not found');
  }

  await ComplexAmenity.destroy({ where: { complexId } });
  if (amenityIds.length > 0) {
    await ComplexAmenity.bulkCreate(
      amenityIds.map((amenityId) => ({ complexId, amenityId }))
    );
  }
}

export async function addEmployee(complexId: number, userId: number, complexRole: 'OWNER' | 'ADMIN' | 'STAFF') {
  const complex = await SportsComplex.findByPk(complexId);
  if (!complex) throw new NotFoundError('Complex not found');

  const user = await User.findByPk(userId);
  if (!user) throw new NotFoundError('User not found');

  return ComplexEmployee.create({ complexId, userId, complexRole });
}

export async function removeEmployee(complexId: number, userId: number) {
  const deleted = await ComplexEmployee.destroy({
    where: { complexId, userId },
  });
  if (deleted === 0) throw new NotFoundError('Employee not found');
}

export async function addImage(complexId: number, imageUrl: string, isCover = false) {
  const complex = await SportsComplex.findByPk(complexId);
  if (!complex) throw new NotFoundError('Complex not found');

  return ComplexImage.create({ complexId, imageUrl, isCover });
}

export async function removeImage(id: number) {
  const image = await ComplexImage.findByPk(id);
  if (!image) throw new NotFoundError('Image not found');
  await image.destroy();
}
