import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

interface ComplexEmployeeAttributes {
  complexId: number;
  userId: number;
  complexRole: 'OWNER' | 'ADMIN' | 'STAFF';
}

export class ComplexEmployee extends Model<ComplexEmployeeAttributes>   implements ComplexEmployeeAttributes {
  declare complexId: number;
  declare userId: number;
  declare complexRole: 'OWNER' | 'ADMIN' | 'STAFF';
}

ComplexEmployee.init(
  {
    complexId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true,
      field: 'complex_id',
    },
    userId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true,
      field: 'user_id',
    },
    complexRole: {
      type: DataTypes.ENUM('OWNER', 'ADMIN', 'STAFF'),
      allowNull: false,
      defaultValue: 'STAFF',
      field: 'complex_role',
    },
  },
  {
    sequelize,
    tableName: 'complex_employees',
  },
);
