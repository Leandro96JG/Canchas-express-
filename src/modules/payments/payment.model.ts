import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface PaymentAttributes {
  id: number;
  reservationId: number;
  paymentMethodId: number;
  amount: number;
  paymentType: 'PARTIAL' | 'FULL';
  paymentDate: Date;
}

interface PaymentCreationAttributes extends Optional<PaymentAttributes, 'id' | 'paymentDate'> {}

export class Payment extends Model<PaymentAttributes, PaymentCreationAttributes>   implements PaymentAttributes {
  declare id: number;
  declare reservationId: number;
  declare paymentMethodId: number;
  declare amount: number;
  declare paymentType: 'PARTIAL' | 'FULL';
  declare paymentDate: Date;
}

Payment.init(
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    reservationId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: 'reservation_id',
    },
    paymentMethodId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: 'payment_method_id',
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    paymentType: {
      type: DataTypes.ENUM('PARTIAL', 'FULL'),
      allowNull: false,
      field: 'payment_type',
    },
    paymentDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'payment_date',
    },
  },
  {
    sequelize,
    tableName: 'payments',
    indexes: [{ fields: ['reservation_id'] }],
  },
);
