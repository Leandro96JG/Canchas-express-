import app from './app';
import sequelize from './config/database';
import { env } from './config/environment';
import { setupAssociations } from './database/models';

async function start() {
  try {
    setupAssociations();

    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    await sequelize.sync();
    console.log('Database tables synchronized.');

    app.listen(env.port, () => {
      console.log(`Server running on port ${env.port}`);
      console.log(`API docs: http://localhost:${env.port}/api-docs`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
