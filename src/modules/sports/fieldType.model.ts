import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface FieldTypeAttributes {
  id: number;
  sportId: number;
  name: string;
}

interface FieldTypeCreationAttributes extends Optional<FieldTypeAttributes, 'id'> {}

export class FieldType extends Model<FieldTypeAttributes, FieldTypeCreationAttributes> implements FieldTypeAttributes {
  public id!: number;
  public sportId!: number;
  public name!: string;
}

FieldType.init(
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    sportId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: 'sport_id',
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'field_types',
  },
);
