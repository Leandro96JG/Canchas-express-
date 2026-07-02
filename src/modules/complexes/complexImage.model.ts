import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface ComplexImageAttributes {
  id: number;
  complexId: number;
  imageUrl: string;
  isCover: boolean;
  createdAt: Date;
}

interface ComplexImageCreationAttributes extends Optional<ComplexImageAttributes, 'id' | 'isCover' | 'createdAt'> {}

export class ComplexImage extends Model<ComplexImageAttributes, ComplexImageCreationAttributes>   implements ComplexImageAttributes {
  declare id: number;
  declare complexId: number;
  declare imageUrl: string;
  declare isCover: boolean;
  declare createdAt: Date;
}

ComplexImage.init(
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
    tableName: 'complex_images',
  },
);
