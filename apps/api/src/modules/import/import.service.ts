import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import * as ExcelJS from 'exceljs';
import { Asset, AssetAssignment, StaffMember, Position, Tag, Category } from '../../entities';
import { AssignType, AssetCondition } from '@sat/shared';

@Injectable()
export class ImportService {
  constructor(
    @InjectRepository(Asset) private assetRepo: Repository<Asset>,
    @InjectRepository(AssetAssignment) private assignmentRepo: Repository<AssetAssignment>,
    @InjectRepository(StaffMember) private staffRepo: Repository<StaffMember>,
    @InjectRepository(Position) private positionRepo: Repository<Position>,
    @InjectRepository(Tag) private tagRepo: Repository<Tag>,
    @InjectRepository(Category) private categoryRepo: Repository<Category>,
    private dataSource: DataSource,
  ) {}

  async parseDistribution(buffer: Buffer) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as any);

    const sheets = workbook.worksheets.map(ws => ({
      name: ws.name,
      rowCount: ws.rowCount,
    }));

    // Parse first sheet by default
    const sheet = workbook.worksheets[0];
    if (!sheet) return { sheets, rows: [], headers: [] };

    const headers: string[] = [];
    const firstRow = sheet.getRow(1);
    firstRow.eachCell((cell, colNumber) => {
      headers[colNumber - 1] = String(cell.value || `Колонка ${colNumber}`);
    });

    const rows: Record<string, any>[] = [];
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // skip header
      const rowData: Record<string, any> = { _rowNumber: rowNumber };
      row.eachCell((cell, colNumber) => {
        rowData[headers[colNumber - 1] || `col${colNumber}`] = cell.value;
      });
      rows.push(rowData);
    });

    return { sheets, headers, rows };
  }

  async parseSheet(buffer: Buffer, sheetIndex: number) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as any);

    const sheet = workbook.worksheets[sheetIndex];
    if (!sheet) return { headers: [], rows: [] };

    const headers: string[] = [];
    const firstRow = sheet.getRow(1);
    firstRow.eachCell((cell, colNumber) => {
      headers[colNumber - 1] = String(cell.value || `Колонка ${colNumber}`);
    });

    const rows: Record<string, any>[] = [];
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      const rowData: Record<string, any> = { _rowNumber: rowNumber };
      row.eachCell((cell, colNumber) => {
        rowData[headers[colNumber - 1] || `col${colNumber}`] = cell.value;
      });
      rows.push(rowData);
    });

    return { headers, rows };
  }

  async confirmDistribution(items: Array<{
    name: string;
    serialNumber?: string;
    inventoryNumber?: string;
    categoryId?: string;
    quantity?: number;
    unitOfMeasure?: string;
    condition?: string;
    assignToPersonId?: string;
    assignToPositionId?: string;
    notes?: string;
  }>, userId: string) {
    const results = { created: 0, assigned: 0, errors: [] as string[] };

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (const item of items) {
        const asset = new Asset();
        asset.name = item.name;
        asset.serialNumber = item.serialNumber || '';
        asset.inventoryNumber = item.inventoryNumber || '';
        asset.categoryId = item.categoryId || null;
        asset.quantity = item.quantity || 1;
        asset.unitOfMeasure = item.unitOfMeasure || 'шт';
        asset.condition = (item.condition as AssetCondition) || AssetCondition.SERVICEABLE;
        asset.notes = item.notes || '';

        const savedAsset = await queryRunner.manager.save(Asset, asset);
        results.created++;

        if (item.assignToPersonId) {
          const assignment = new AssetAssignment();
          assignment.assetId = savedAsset.id;
          assignment.assignType = AssignType.PERSON;
          assignment.assignedToId = item.assignToPersonId;
          assignment.assignedAt = new Date();
          assignment.assignedByUserId = userId;
          assignment.notes = 'Імпорт з роздатки';
          await queryRunner.manager.save(AssetAssignment, assignment);
          results.assigned++;
        } else if (item.assignToPositionId) {
          const assignment = new AssetAssignment();
          assignment.assetId = savedAsset.id;
          assignment.assignType = AssignType.POSITION;
          assignment.assignedToId = item.assignToPositionId;
          assignment.assignedAt = new Date();
          assignment.assignedByUserId = userId;
          assignment.notes = 'Імпорт з роздатки';
          await queryRunner.manager.save(AssetAssignment, assignment);
          results.assigned++;
        }
      }

      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }

    return results;
  }

  async parseStaffList(buffer: Buffer) {
    return this.parseDistribution(buffer);
  }

  async confirmStaffList(items: Array<{
    lastName: string;
    firstName: string;
    middleName?: string;
    rank?: string;
    positionTitle?: string;
    unit?: string;
    staffListRef?: string;
  }>) {
    const results = { staffCreated: 0, staffUpdated: 0, positionsCreated: 0, linked: 0, errors: [] as string[] };

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (const item of items) {
        // Deduplicate by full name
        let staff = await queryRunner.manager.findOne(StaffMember, {
          where: { lastName: item.lastName, firstName: item.firstName, middleName: item.middleName || '' },
        });

        if (staff) {
          if (item.rank) staff.rank = item.rank;
          await queryRunner.manager.save(StaffMember, staff);
          results.staffUpdated++;
        } else {
          staff = new StaffMember();
          staff.lastName = item.lastName;
          staff.firstName = item.firstName;
          staff.middleName = item.middleName || '';
          staff.rank = item.rank || '';
          staff = await queryRunner.manager.save(StaffMember, staff);
          results.staffCreated++;
        }

        // Create position if title is provided
        if (item.positionTitle) {
          let position = new Position();
          position.title = item.positionTitle;
          position.unit = item.unit || '';
          position.staffListRef = item.staffListRef || '';
          position.currentPersonId = staff.id;
          position = await queryRunner.manager.save(Position, position);
          results.positionsCreated++;

          // Link
          staff.currentPositionId = position.id;
          await queryRunner.manager.save(StaffMember, staff);
          results.linked++;
        }
      }

      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }

    return results;
  }
}
