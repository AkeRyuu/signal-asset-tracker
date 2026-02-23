import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Asset, AssetAssignment, StaffMember, Position, Tag, Category } from '../../entities';
import { ImportController } from './import.controller';
import { ImportService } from './import.service';

@Module({
  imports: [TypeOrmModule.forFeature([Asset, AssetAssignment, StaffMember, Position, Tag, Category])],
  controllers: [ImportController],
  providers: [ImportService],
})
export class ImportModule {}
