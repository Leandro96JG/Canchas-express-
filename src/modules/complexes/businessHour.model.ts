import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface BusinessHourAttributes {
  id: number;
  complexId: number;
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
}

interface BusinessHourCreationAttributes extends Optional<BusinessHourAttributes, 'id'> {}

export class BusinessHour extends Model<BusinessHourAttributes, BusinessHourCreationAttributes>   implements BusinessHourAttributes {
  declare id: number;
  declare complexId: number;
  declare dayOfWeek: number;
  declare openTime: string;
  declare closeTime: string;
}

BusinessHour.init(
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
    dayOfWeek: {
      type: DataTypes.TINYINT,
      allowNull: false,
      field: 'day_of_week',
    },
    openTime: {
      type: DataTypes.TIME,
      allowNull: false,
      field: 'open_time',
    },
    closeTime: {
      type: DataTypes.TIME,
      allowNull: false,
      field: 'close_time',
    },
  },
  {
    sequelize,
    tableName: 'business_hours',
  },
);
