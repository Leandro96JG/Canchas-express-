import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface FieldPricingRuleAttributes {
  id: number;
  fieldId: number;
  dayOfWeek: number | null;
  startTime: string;
  endTime: string;
  pricePerHour: number;
}

interface FieldPricingRuleCreationAttributes extends Optional<FieldPricingRuleAttributes, 'id' | 'dayOfWeek'> {}

export class FieldPricingRule extends Model<FieldPricingRuleAttributes, FieldPricingRuleCreationAttributes> implements FieldPricingRuleAttributes {
  public id!: number;
  public fieldId!: number;
  public dayOfWeek!: number | null;
  public startTime!: string;
  public endTime!: string;
  public pricePerHour!: number;
}

FieldPricingRule.init(
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    fieldId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: 'field_id',
    },
    dayOfWeek: {
      type: DataTypes.TINYINT,
      allowNull: true,
      field: 'day_of_week',
    },
    startTime: {
      type: DataTypes.TIME,
      allowNull: false,
      field: 'start_time',
    },
    endTime: {
      type: DataTypes.TIME,
      allowNull: false,
      field: 'end_time',
    },
    pricePerHour: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'price_per_hour',
    },
  },
  {
    sequelize,
    tableName: 'field_pricing_rules',
  },
);
