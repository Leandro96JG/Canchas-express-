import './types/express';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import cookieParser from 'cookie-parser';
import { swaggerSpec } from './config/swagger';
import { env } from './config/environment';
import { generalLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/users/user.routes';
import sportRoutes from './modules/sports/sport.routes';
import complexRoutes from './modules/complexes/complex.routes';
import fieldRoutes from './modules/fields/field.routes';
import reservationRoutes from './modules/reservations/reservation.routes';
import paymentRoutes from './modules/payments/payment.routes';
import uploadRoutes from './modules/uploads/upload.routes';

const app = express();

// Middleware globales: aportan seguridad, configuración de CORS, logs y parsing de datos.
app.use(helmet()); // Agrega cabeceras de seguridad HTTP.
app.use(cors({ origin: env.corsOrigin, credentials: true })); // Permite solicitudes desde el frontend y envía cookies.
app.use(morgan('dev')); // Registra peticiones HTTP en consola durante desarrollo.
app.use(express.json({ limit: '10mb' })); // Permite leer cuerpos JSON en las solicitudes.
app.use(express.urlencoded({ extended: true })); // Permite leer datos de formularios HTML.
app.use(cookieParser()); // Lee cookies enviadas por el cliente.
app.use(generalLimiter); // Limita la cantidad de peticiones para evitar abuso.

// Documentación de la API con Swagger.
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rutas principales de la aplicación, organizadas por módulo.
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/sports', sportRoutes);
app.use('/api/complexes', complexRoutes);
app.use('/api/fields', fieldRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/uploads', uploadRoutes);

// Endpoint de verificación rápida para confirmar que el servidor está vivo.
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Si ninguna ruta anterior coincide, se responde con un error 404.
app.use((_req, res) => {
  res.status(404).json({
    status: 404,
    message: 'Route not found',
    data: null,
    errors: null,
  });
});

// Middleware final para capturar errores y enviarlos de forma consistente.
app.use(errorHandler);

export default app;
