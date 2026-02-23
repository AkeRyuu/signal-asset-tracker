import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Asset, AssetAssignment, Category, Tag } from '../../entities';
import { ExportController } from './export.controller';
import { ExportService } from './export.service';
import { AssetsModule } from '../assets/assets.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Asset, AssetAssignment, Category, Tag]),
    AssetsModule,
  ],
  controllers: [ExportController],
  providers: [ExportService],
})
export class ExportModule {}
