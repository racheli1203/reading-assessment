import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

export const databaseConfig = (cs: ConfigService): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: cs.get<string>('DB_HOST', 'localhost'),
  port: cs.get<number>('DB_PORT', 5433),
  username: cs.get<string>('DB_USER'),
  password: cs.get<string>('DB_PASSWORD'),
  database: cs.get<string>('DB_NAME'),
  autoLoadEntities: true,
  synchronize: cs.get<string>('NODE_ENV') !== 'production',
  logging: cs.get<string>('NODE_ENV') === 'development',
  extra: { options: '-c client_encoding=UTF8' },
});
