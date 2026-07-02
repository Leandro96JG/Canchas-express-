import { Op } from 'sequelize';
import { Sport } from './sport.model';
import { FieldType } from './fieldType.model';
import { NotFoundError, ConflictError } from '../../shared/errors';

export async function listSports() {
  return Sport.findAll({
    include: [{ model: FieldType, as: 'fieldTypes', attributes: ['id', 'name'] }],
    order: [['name', 'ASC']],
  });
}

export async function getSportById(id: number) {
  const sport = await Sport.findByPk(id, {
    include: [{ model: FieldType, as: 'fieldTypes', attributes: ['id', 'name'] }],
  });

  if (!sport) {
    throw new NotFoundError('Sport not found');
  }

  return sport;
}

export async function createSport(name: string) {
  const existing = await Sport.findOne({ where: { name } });
  if (existing) {
    throw new ConflictError('Sport already exists');
  }

  return Sport.create({ name });
}

export async function updateSport(id: number, name: string) {
  const sport = await Sport.findByPk(id);
  if (!sport) {
    throw new NotFoundError('Sport not found');
  }

  const existing = await Sport.findOne({ where: { name, id: { [Op.ne]: id } } });
  if (existing) {
    throw new ConflictError('Sport name already in use');
  }

  await sport.update({ name });
  return sport;
}

export async function deleteSport(id: number) {
  const sport = await Sport.findByPk(id);
  if (!sport) {
    throw new NotFoundError('Sport not found');
  }

  await sport.destroy();
}

export async function createFieldType(sportId: number, name: string) {
  const sport = await Sport.findByPk(sportId);
  if (!sport) {
    throw new NotFoundError('Sport not found');
  }

  return FieldType.create({ sportId, name });
}

export async function updateFieldType(id: number, name: string) {
  const fieldType = await FieldType.findByPk(id);
  if (!fieldType) {
    throw new NotFoundError('Field type not found');
  }

  await fieldType.update({ name });
  return fieldType;
}

export async function deleteFieldType(id: number) {
  const fieldType = await FieldType.findByPk(id);
  if (!fieldType) {
    throw new NotFoundError('Field type not found');
  }

  await fieldType.destroy();
}
