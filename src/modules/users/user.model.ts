import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface UserAttributes {
  id: number;
  roleId: number;
  name: string;
  lastname: string;
  email: string;
  password: string;
  phone: string | null;
  createdAt: Date;
  deletedAt: Date | null;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'phone' | 'createdAt' | 'deletedAt'> {}

export class User extends Model<UserAttributes, UserCreationAttributes>   implements UserAttributes {
  declare id: number;
  declare roleId: number;
  declare name: string;
  declare lastname: string;
  declare email: string;
  declare password: string;
  declare phone: string | null;
  declare createdAt: Date;
  declare deletedAt: Date | null;
}

User.init(
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    roleId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: 'role_id',
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    lastname: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(30),
      allowNull: true,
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
    tableName: 'users',
    paranoid: true,
    indexes: [{ fields: ['email'] }],
  },
);
