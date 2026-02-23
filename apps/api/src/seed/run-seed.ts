import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { runSeed } from './seed';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  await runSeed(dataSource);
  await app.close();
  console.log('Seed completed!');
  process.exit(0);
}
bootstrap().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
