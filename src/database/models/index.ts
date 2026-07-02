import { Role } from '../../modules/roles/role.model';
import { User } from '../../modules/users/user.model';
import { RefreshToken } from '../../modules/auth/auth.model';
import { Sport } from '../../modules/sports/sport.model';
import { FieldType } from '../../modules/sports/fieldType.model';
import { SportsComplex } from '../../modules/complexes/complex.model';
import { ComplexImage } from '../../modules/complexes/complexImage.model';
import { BusinessHour } from '../../modules/complexes/businessHour.model';
import { ScheduleException } from '../../modules/complexes/scheduleException.model';
import { Amenity } from '../../modules/complexes/amenity.model';
import { ComplexAmenity } from '../../modules/complexes/complexAmenity.model';
import { ComplexEmployee } from '../../modules/complexes/complexEmployee.model';
import { Field } from '../../modules/fields/field.model';
import { FieldPricingRule } from '../../modules/fields/pricingRule.model';
import { FieldImage } from '../../modules/fields/fieldImage.model';
import { ReservationStatus } from '../../modules/reservations/reservationStatus.model';
import { Reservation } from '../../modules/reservations/reservation.model';
import { PaymentMethod } from '../../modules/payments/paymentMethod.model';
import { Payment } from '../../modules/payments/payment.model';

export function setupAssociations(): void {
  // Role -> User
  Role.hasMany(User, { foreignKey: 'role_id', as: 'users' });
  User.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });

  // User -> RefreshToken
  User.hasMany(RefreshToken, { foreignKey: 'user_id', as: 'refreshTokens' });
  RefreshToken.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // Sport -> FieldType
  Sport.hasMany(FieldType, { foreignKey: 'sport_id', as: 'fieldTypes' });
  FieldType.belongsTo(Sport, { foreignKey: 'sport_id', as: 'sport' });

  // User -> SportsComplex (owner)
  User.hasMany(SportsComplex, { foreignKey: 'owner_id', as: 'ownedComplexes' });
  SportsComplex.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

  // SportsComplex -> ComplexImage
  SportsComplex.hasMany(ComplexImage, { foreignKey: 'complex_id', as: 'images' });
  ComplexImage.belongsTo(SportsComplex, { foreignKey: 'complex_id', as: 'complex' });

  // SportsComplex -> BusinessHour
  SportsComplex.hasMany(BusinessHour, { foreignKey: 'complex_id', as: 'businessHours' });
  BusinessHour.belongsTo(SportsComplex, { foreignKey: 'complex_id', as: 'complex' });

  // SportsComplex -> ScheduleException
  SportsComplex.hasMany(ScheduleException, { foreignKey: 'complex_id', as: 'scheduleExceptions' });
  ScheduleException.belongsTo(SportsComplex, { foreignKey: 'complex_id', as: 'complex' });

  // SportsComplex <-> Amenity (M:N via ComplexAmenity)
  SportsComplex.belongsToMany(Amenity, {
    through: ComplexAmenity,
    foreignKey: 'complex_id',
    otherKey: 'amenity_id',
    as: 'amenities',
  });
  Amenity.belongsToMany(SportsComplex, {
    through: ComplexAmenity,
    foreignKey: 'amenity_id',
    otherKey: 'complex_id',
    as: 'complexes',
  });

  // SportsComplex -> ComplexEmployee
  SportsComplex.hasMany(ComplexEmployee, { foreignKey: 'complex_id', as: 'employees' });
  ComplexEmployee.belongsTo(SportsComplex, { foreignKey: 'complex_id', as: 'complex' });

  // User -> ComplexEmployee
  User.hasMany(ComplexEmployee, { foreignKey: 'user_id', as: 'employments' });
  ComplexEmployee.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // SportsComplex -> Field
  SportsComplex.hasMany(Field, { foreignKey: 'complex_id', as: 'fields' });
  Field.belongsTo(SportsComplex, { foreignKey: 'complex_id', as: 'complex' });

  // FieldType -> Field
  FieldType.hasMany(Field, { foreignKey: 'field_type_id', as: 'fields' });
  Field.belongsTo(FieldType, { foreignKey: 'field_type_id', as: 'fieldType' });

  // Field -> FieldPricingRule
  Field.hasMany(FieldPricingRule, { foreignKey: 'field_id', as: 'pricingRules' });
  FieldPricingRule.belongsTo(Field, { foreignKey: 'field_id', as: 'field' });

  // Field -> FieldImage
  Field.hasMany(FieldImage, { foreignKey: 'field_id', as: 'images' });
  FieldImage.belongsTo(Field, { foreignKey: 'field_id', as: 'field' });

  // ReservationStatus -> Reservation
  ReservationStatus.hasMany(Reservation, { foreignKey: 'status_id', as: 'reservations' });
  Reservation.belongsTo(ReservationStatus, { foreignKey: 'status_id', as: 'status' });

  // User -> Reservation
  User.hasMany(Reservation, { foreignKey: 'user_id', as: 'reservations' });
  Reservation.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // Field -> Reservation
  Field.hasMany(Reservation, { foreignKey: 'field_id', as: 'reservations' });
  Reservation.belongsTo(Field, { foreignKey: 'field_id', as: 'field' });

  // PaymentMethod -> Payment
  PaymentMethod.hasMany(Payment, { foreignKey: 'payment_method_id', as: 'payments' });
  Payment.belongsTo(PaymentMethod, { foreignKey: 'payment_method_id', as: 'paymentMethod' });

  // Reservation -> Payment
  Reservation.hasMany(Payment, { foreignKey: 'reservation_id', as: 'payments' });
  Payment.belongsTo(Reservation, { foreignKey: 'reservation_id', as: 'reservation' });
}

export {
  Role,
  User,
  RefreshToken,
  Sport,
  FieldType,
  SportsComplex,
  ComplexImage,
  BusinessHour,
  ScheduleException,
  Amenity,
  ComplexAmenity,
  ComplexEmployee,
  Field,
  FieldPricingRule,
  FieldImage,
  ReservationStatus,
  Reservation,
  PaymentMethod,
  Payment,
};
