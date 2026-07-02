import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface ScheduleExceptionAttributes {
  id: number;
  complexId: number;
  fieldId: number | null;
  startDatetime: Date;
  endDatetime: Date;
  reason: string | null;
}

interface ScheduleExceptionCreationAttributes extends Optional<ScheduleExceptionAttributes, 'id' | 'fieldId' | 'reason'> {}

export class ScheduleException extends Model<ScheduleExceptionAttributes, ScheduleExceptionCreationAttributes> implements ScheduleExceptionAttributes {
  public id!: number;
  public complexId!: number;
  public fieldId!: number | null;
  public startDatetime!: Date;
  public endDatetime!: Date;
  public reason!: string | null;
}

ScheduleException.init(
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
    fieldId: {
      type: DataTypes.BIGINT,
      allowNull: true,
      field: 'field_id',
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
    reason: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'schedule_exceptions',
  },
);
