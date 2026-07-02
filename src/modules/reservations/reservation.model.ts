import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface ReservationAttributes {
  id: number;
  userId: number;
  fieldId: number;
  statusId: number;
  startDatetime: Date;
  endDatetime: Date;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  createdAt: Date;
}

interface ReservationCreationAttributes extends Optional<ReservationAttributes, 'id' | 'paidAmount' | 'remainingAmount' | 'createdAt'> {}

export class Reservation extends Model<ReservationAttributes, ReservationCreationAttributes>   implements ReservationAttributes {
  declare id: number;
  declare userId: number;
  declare fieldId: number;
  declare statusId: number;
  declare startDatetime: Date;
  declare endDatetime: Date;
  declare totalAmount: number;
  declare paidAmount: number;
  declare remainingAmount: number;
  declare createdAt: Date;
}

Reservation.init(
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: 'user_id',
    },
    fieldId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: 'field_id',
    },
    statusId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: 'status_id',
    },
    startDatetime: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'start_datetime',
    },
    endDatetime: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'end_datetime',
    },
    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'total_amount',
    },
    paidAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'paid_amount',
    },
    remainingAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'remaining_amount',
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'created_at',
    },
  },
  {
    sequelize,
    tableName: 'reservations',
    indexes: [
      { fields: ['field_id', 'start_datetime', 'end_datetime'] },
      { fields: ['user_id'] },
      { fields: ['status_id'] },
    ],
  },
);
