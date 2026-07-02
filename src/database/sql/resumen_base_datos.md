# Resumen de la base de datos de reservas de canchas

## Propósito general
Esta base de datos está diseñada para gestionar un sistema de reservas de canchas deportivas. Permite registrar complejos deportivos, canchas, horarios, reservas, pagos y usuarios con distintos roles.

## Lógica principal del sistema
El flujo general del negocio es este:

1. Se crea un complejo deportivo.
2. Ese complejo tiene una o varias canchas.
3. Cada cancha tiene un precio base y puede tener reglas especiales de precio por horario.
4. Un usuario puede reservar una cancha en un rango de tiempo.
5. La reserva puede tener un estado como pendiente, confirmada o cancelada.
6. La reserva puede pagarse de forma parcial o completa.

## Entidades principales

### 1. Usuarios
Representa a las personas que usan el sistema.

- Puede ser dueño de un complejo.
- Puede ser empleado de un complejo.
- Puede ser un cliente que realiza reservas.

### 2. Roles
Define los tipos de usuario del sistema.

Ejemplos:
- Superadmin
- Usuario normal

### 3. Complejos deportivos
Representa un negocio o lugar donde se ofrecen canchas.

Incluye:
- nombre
- dirección
- contacto
- ubicación geográfica
- porcentaje requerido para reservar

### 4. Canchas
Cada complejo tiene varias canchas.

Cada cancha tiene:
- nombre
- tipo de deporte
- precio por hora
- estado de disponibilidad

### 5. Tipos de cancha
Clasifica las canchas según el deporte o modalidad.

Ejemplos:
- Fútbol 5
- Tenis
- Básquet

### 6. Horarios del complejo
Define los horarios regulares de atención de un complejo.

Por ejemplo:
- abre a las 8:00
- cierra a las 22:00

### 7. Excepciones de horario
Permite indicar días especiales en los que el horario cambia.

Ejemplos:
- feriados
- mantenimiento
- torneos

### 8. Comodidades
Representan servicios adicionales del complejo.

Ejemplos:
- estacionamiento
- vestuarios
- buffet

### 9. Reservas
Es la tabla central del negocio.

Una reserva guarda:
- quién hizo la reserva
- qué cancha se reservó
- cuándo empieza y termina
- cuánto cuesta
- cuánto ya se pagó

### 10. Pagos
Registra los pagos realizados para cada reserva.

Puede haber:
- pago parcial
- pago completo

## Relación entre tablas
La base de datos sigue una estructura jerárquica y funcional:

- Un usuario puede tener un rol.
- Un usuario puede ser dueño de uno o varios complejos.
- Un complejo tiene muchas canchas.
- Cada cancha pertenece a un tipo de cancha.
- Un complejo tiene horarios normales y excepciones.
- Un usuario puede reservar una cancha.
- Una reserva tiene uno o varios pagos.

## Flujo típico de uso
1. Se registra un usuario.
2. Se crea un complejo deportivo asociado a ese usuario.
3. Se agregan canchas al complejo.
4. Se definen horarios y excepciones.
5. Un cliente realiza una reserva.
6. Se registran los pagos correspondientes.

## Diagrama de relaciones
```mermaid
erDiagram
    ROLES ||--o{ USERS : has
    USERS ||--o{ SPORTS_COMPLEXES : owns
    USERS ||--o{ RESERVATIONS : makes
    USERS ||--o{ COMPLEX_EMPLOYEES : works_in

    SPORTS_COMPLEXES ||--o{ FIELDS : contains
    SPORTS_COMPLEXES ||--o{ BUSINESS_HOURS : has
    SPORTS_COMPLEXES ||--o{ SCHEDULE_EXCEPTIONS : has
    SPORTS_COMPLEXES ||--o{ COMPLEX_AMENITIES : has
    SPORTS_COMPLEXES ||--o{ COMPLEX_IMAGES : has

    SPORTS ||--o{ FIELD_TYPES : defines
    FIELD_TYPES ||--o{ FIELDS : classifies
    FIELDS ||--o{ FIELD_PRICING_RULES : has
    FIELDS ||--o{ FIELD_IMAGES : has
    FIELDS ||--o{ RESERVATIONS : booked_in

    RESERVATIONS ||--o{ PAYMENTS : has
    RESERVATION_STATUS ||--o{ RESERVATIONS : classified_as
    PAYMENT_METHODS ||--o{ PAYMENTS : uses
    AMENITIES ||--o{ COMPLEX_AMENITIES : assigned_to
```

## Nota importante
La estructura está pensada para que el sistema pueda controlar:
- disponibilidad de canchas,
- precios por horario,
- estados de reserva,
- pagos y saldos pendientes.
