import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface FieldImageAttributes {
  id: number;
  fieldId: number;
  imageUrl: string;
  isCover: boolean;
  createdAt: Date;
}

interface FieldImageCreationAttributes extends Optional<FieldImageAttributes, 'id' | 'isCover' | 'createdAt'> {}

export class FieldImage extends Model<FieldImageAttributes, FieldImageCreationAttributes>   implements FieldImageAttributes {
  declare id: number;
  declare fieldId: number;
  declare imageUrl: string;
  declare isCover: boolean;
  declare createdAt: Date;
}

FieldImage.init(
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
    imageUrl: {
      type: DataTypes.STRING(500),
      allowNull: false,
      field: 'image_url',
    },
    isCover: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_cover',
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'created_at',
    },
  },
  {
    sequelize,
    tableName: 'field_images',
  },
);
