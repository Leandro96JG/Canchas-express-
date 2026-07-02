import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface FieldAttributes {
  id: number;
  complexId: number;
  fieldTypeId: number;
  name: string;
  description: string | null;
  pricePerHour: number;
  status: 'AVAILABLE' | 'MAINTENANCE' | 'DISABLED';
  createdAt: Date;
  deletedAt: Date | null;
}

interface FieldCreationAttributes extends Optional<FieldAttributes, 'id' | 'description' | 'status' | 'createdAt' | 'deletedAt'> {}

export class Field extends Model<FieldAttributes, FieldCreationAttributes>   implements FieldAttributes {
  declare id: number;
  declare complexId: number;
  declare fieldTypeId: number;
  declare name: string;
  declare description: string | null;
  declare pricePerHour: number;
  declare status: 'AVAILABLE' | 'MAINTENANCE' | 'DISABLED';
  declare createdAt: Date;
  declare deletedAt: Date | null;
}

Field.init(
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    complexId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: 'complex_id',
    },
    fieldTypeId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: 'field_type_id',
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    pricePerHour: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'price_per_hour',
    },
    status: {
      type: DataTypes.ENUM('AVAILABLE', 'MAINTENANCE', 'DISABLED'),
      allowNull: false,
      defaultValue: 'AVAILABLE',
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'created_at',
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'deleted_at',
    },
  },
  {
    sequelize,
    tableName: 'fields',
    paranoid: true,
  },
);
