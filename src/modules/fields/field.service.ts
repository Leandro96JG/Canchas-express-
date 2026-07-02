import { Field } from './field.model';
import { FieldPricingRule } from './pricingRule.model';
import { FieldImage } from './fieldImage.model';
import { FieldType } from '../sports/fieldType.model';
import { SportsComplex } from '../complexes/complex.model';
import { NotFoundError } from '../../shared/errors';

export async function listFields(complexId?: number) {
  const where: any = {};
  if (complexId) where.complexId = complexId;

  return Field.findAll({
    where,
    include: [
      { model: FieldType, as: 'fieldType', attributes: ['id', 'name'] },
      { model: FieldImage, as: 'images', limit: 1, where: { is_cover: true }, required: false },
    ],
    order: [['name', 'ASC']],
  });
}

export async function getFieldById(id: number) {
  const field = await Field.findByPk(id, {
    include: [
      { model: FieldType, as: 'fieldType' },
      { model: FieldPricingRule, as: 'pricingRules' },
      { model: FieldImage, as: 'images' },
      { model: SportsComplex, as: 'complex', attributes: ['id', 'name', 'reservation_percentage_required'] },
    ],
  });

  if (!field) {
    throw new NotFoundError('Field not found');
  }

  return field;
}

export async function createField(complexId: number, data: any) {
  const complex = await SportsComplex.findByPk(complexId);
  if (!complex) throw new NotFoundError('Complex not found');

  return Field.create({ complexId, ...data });
}

export async function updateField(id: number, data: any) {
  const field = await Field.findByPk(id);
  if (!field) throw new NotFoundError('Field not found');

  await field.update(data);
  return field;
}

export async function deleteField(id: number) {
  const field = await Field.findByPk(id);
  if (!field) throw new NotFoundError('Field not found');

  await field.destroy();
}

export async function setPricingRules(fieldId: number, rules: any[]) {
  const field = await Field.findByPk(fieldId);
  if (!field) throw new NotFoundError('Field not found');

  await FieldPricingRule.destroy({ where: { fieldId } });
  return FieldPricingRule.bulkCreate(
    rules.map((r) => ({ fieldId, ...r }))
  );
}

export async function getPricingRules(fieldId: number) {
  return FieldPricingRule.findAll({ where: { fieldId } });
}

export async function addImage(fieldId: number, imageUrl: string, isCover = false) {
  const field = await Field.findByPk(fieldId);
  if (!field) throw new NotFoundError('Field not found');

  return FieldImage.create({ fieldId, imageUrl, isCover });
}

export async function removeImage(id: number) {
  const image = await FieldImage.findByPk(id);
  if (!image) throw new NotFoundError('Image not found');
  await image.destroy();
}
