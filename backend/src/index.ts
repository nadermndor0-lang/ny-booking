import app from './app';
import { env } from './config/env';
import prisma from './lib/prisma';

const PORT = env.PORT || 3001;

async function bootstrap() {
  try {
    // Check if we can connect to the database
    await prisma.$connect();
    console.log('📦 Connected to the database');

    const server = app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT} in ${env.NODE_ENV} mode`);
    });

    // Graceful shutdown
    const gracefulShutdown = async () => {
      console.log('\nShutting down gracefully...');
      server.close(async () => {
        console.log('HTTP server closed');
        await prisma.$disconnect();
        console.log('Database connection closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
    process.on('unhandledRejection', (err) => {
      console.error('Unhandled Rejection:', err);
      // Let the process crash, but ensure we disconnect from DB
      prisma.$disconnect().then(() => process.exit(1));
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

bootstrap();
