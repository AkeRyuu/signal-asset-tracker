import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from './config/config.module';
import { HealthController } from './health.controller';
import { User, StaffMember, Position, Category, Tag, Asset, AssetAssignment, AuditLog } from './entities';
import { AuthModule } from './modules/auth/auth.module';
import { StaffModule } from './modules/staff/staff.module';
import { PositionsModule } from './modules/positions/positions.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { TagsModule } from './modules/tags/tags.module';
import { AssetsModule } from './modules/assets/assets.module';
import { AuditModule } from './modules/audit/audit.module';
import { ImportModule } from './modules/import/import.module';
import { ExportModule } from './modules/export/export.module';
import { UsersModule } from './modules/users/users.module';
import { AuditInterceptor } from './common/interceptors/audit.interceptor';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME || 'sat',
      password: process.env.DB_PASSWORD || 'sat_secret',
      database: process.env.DB_DATABASE || 'signal_asset_tracker',
      entities: [User, StaffMember, Position, Category, Tag, Asset, AssetAssignment, AuditLog],
      synchronize: true,
    }),
    AuthModule,
    StaffModule,
    PositionsModule,
    CategoriesModule,
    TagsModule,
    AssetsModule,
    AuditModule,
    ImportModule,
    ExportModule,
    UsersModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
  ],
})
export class AppModule {}
