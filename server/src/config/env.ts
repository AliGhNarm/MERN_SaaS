import dotenv from 'dotenv';

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT || 4000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL: process.env.DATABASE_URL || '',
  JWT_SECRET: process.env.JWT_SECRET || 'maison-eclat-dev-access-secret',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'maison-eclat-dev-refresh-secret',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  TURNAROUND_BUFFER_DAYS: Number(process.env.TURNAROUND_BUFFER_DAYS || 1),
};
