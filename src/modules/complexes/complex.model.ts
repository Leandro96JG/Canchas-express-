import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface SportsComplexAttributes {
  id: number;
  ownerId: number;
  name: string;
  description: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  latitude: number | null;
  longitude: number | null;
  reservationPercentageRequired: number;
  createdAt: Date;
  deletedAt: Date | null;
}

interface SportsComplexCreationAttributes extends Optional<SportsComplexAttributes, 'id' | 'createdAt' | 'deletedAt'> {}

export class SportsComplex extends Model<SportsComplexAttributes, SportsComplexCreationAttributes>   implements SportsComplexAttributes {
  declare id: number;
  declare ownerId: number;
  declare name: string;
  declare description: string | null;
  declare address: string | null;
  declare phone: string | null;
  declare email: string | null;
  declare latitude: number | null;
  declare longitude: number | null;
  declare reservationPercentageRequired: number;
  declare createdAt: Date;
  declare deletedAt: Date | null;
}

SportsComplex.init(
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    ownerId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: 'owner_id',
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    phone: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true,
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true,
    },
    reservationPercentageRequired: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0.00,
      field: 'reservation_percentage_required',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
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
    tableName: 'sports_complexes',
    paranoid: true,
  },
);
