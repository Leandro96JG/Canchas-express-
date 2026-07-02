import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface PaymentMethodAttributes {
  id: number;
  name: string;
}

interface PaymentMethodCreationAttributes extends Optional<PaymentMethodAttributes, 'id'> {}

export class PaymentMethod extends Model<PaymentMethodAttributes, PaymentMethodCreationAttributes>   implements PaymentMethodAttributes {
  declare id: number;
  declare name: string;
}

PaymentMethod.init(
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
  },
  {
    sequelize,
    tableName: 'payment_methods',
  },
);
