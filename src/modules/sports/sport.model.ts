import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface SportAttributes {
  id: number;
  name: string;
}

interface SportCreationAttributes extends Optional<SportAttributes, 'id'> {}

export class Sport extends Model<SportAttributes, SportCreationAttributes>   implements SportAttributes {
  declare id: number;
  declare name: string;
}

Sport.init(
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
  },
  {
    sequelize,
    tableName: 'sports',
  },
);
