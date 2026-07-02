import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface AmenityAttributes {
  id: number;
  name: string;
}

interface AmenityCreationAttributes extends Optional<AmenityAttributes, 'id'> {}

export class Amenity extends Model<AmenityAttributes, AmenityCreationAttributes>   implements AmenityAttributes {
  declare id: number;
  declare name: string;
}

Amenity.init(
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
    tableName: 'amenities',
  },
);
