import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

interface ComplexAmenityAttributes {
  complexId: number;
  amenityId: number;
}

export class ComplexAmenity extends Model<ComplexAmenityAttributes>   implements ComplexAmenityAttributes {
  declare complexId: number;
  declare amenityId: number;
}

ComplexAmenity.init(
  {
    complexId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true,
      field: 'complex_id',
    },
    amenityId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true,
      field: 'amenity_id',
    },
  },
  {
    sequelize,
    tableName: 'complex_amenities',
  },
);
