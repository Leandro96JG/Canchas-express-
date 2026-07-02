import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface ReservationStatusAttributes {
  id: number;
  name: string;
}

interface ReservationStatusCreationAttributes extends Optional<ReservationStatusAttributes, 'id'> {}

export class ReservationStatus extends Model<ReservationStatusAttributes, ReservationStatusCreationAttributes>   implements ReservationStatusAttributes {
  declare id: number;
  declare name: string;
}

ReservationStatus.init(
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
    tableName: 'reservation_status',
  },
);
