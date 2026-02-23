import { Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, WidthType, AlignmentType, HeadingLevel, BorderStyle } from 'docx';
import { AssetsService } from '../assets/assets.service';

@Injectable()
export class ExportService {
  constructor(private assetsService: AssetsService) {}

  async generateXlsx(filters: any): Promise<Buffer> {
    // Get all matching assets (large limit)
    const result = await this.assetsService.findAll({ ...filters, page: 1, limit: 10000 });
    const assets = result.data;

    const workbook = new ExcelJS.Workbook();
    workbook.created = new Date();
    const sheet = workbook.addWorksheet('Каталог майна');

    // Headers
    sheet.columns = [
      { header: '№', key: 'num', width: 5 },
      { header: 'Найменування', key: 'name', width: 35 },
      { header: 'Серійний номер', key: 'serialNumber', width: 18 },
      { header: 'Інвентарний номер', key: 'inventoryNumber', width: 18 },
      { header: 'Категорія', key: 'category', width: 20 },
      { header: 'Кількість', key: 'quantity', width: 12 },
      { header: 'Од. вим.', key: 'unitOfMeasure', width: 10 },
      { header: 'Стан', key: 'condition', width: 15 },
      { header: 'Теги', key: 'tags', width: 20 },
      { header: 'Примітки', key: 'notes', width: 25 },
    ];

    // Style header row
    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true };
    headerRow.alignment = { horizontal: 'center' };

    // Data rows
    assets.forEach((asset: any, index: number) => {
      const conditionLabels: Record<string, string> = {
        serviceable: 'Справний',
        limited: 'Обмежено справний',
        unserviceable: 'Несправний',
      };
      sheet.addRow({
        num: index + 1,
        name: asset.name,
        serialNumber: asset.serialNumber || '',
        inventoryNumber: asset.inventoryNumber || '',
        category: asset.category?.name || '',
        quantity: Number(asset.quantity),
        unitOfMeasure: asset.unitOfMeasure,
        condition: conditionLabels[asset.condition] || asset.condition,
        tags: asset.tags?.map((t: any) => t.name).join(', ') || '',
        notes: asset.notes || '',
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  async generateDocx(filters: any): Promise<Buffer> {
    const result = await this.assetsService.findAll({ ...filters, page: 1, limit: 10000 });
    const assets = result.data;

    const conditionLabels: Record<string, string> = {
      serviceable: 'Справний',
      limited: 'Обмежено справний',
      unserviceable: 'Несправний',
    };

    // Table header
    const headerRow = new TableRow({
      children: ['№', 'Найменування', 'Серійний №', 'Кількість', 'Стан', 'Примітки'].map(text =>
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text, bold: true, size: 20 })] })],
          width: { size: text === 'Найменування' ? 3000 : 1500, type: WidthType.DXA },
        }),
      ),
    });

    const dataRows = assets.map((asset: any, index: number) =>
      new TableRow({
        children: [
          String(index + 1),
          asset.name,
          asset.serialNumber || '',
          `${asset.quantity} ${asset.unitOfMeasure}`,
          conditionLabels[asset.condition] || asset.condition,
          asset.notes || '',
        ].map(text =>
          new TableCell({
            children: [new Paragraph({ children: [new TextRun({ text, size: 20 })] })],
          }),
        ),
      }),
    );

    const doc = new Document({
      sections: [{
        children: [
          new Paragraph({
            text: 'ВІДОМІСТЬ ОБЛІКУ МАЙНА',
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            text: `Дата формування: ${new Date().toLocaleDateString('uk')}`,
            alignment: AlignmentType.RIGHT,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: `Всього позицій: ${assets.length}`,
            spacing: { after: 200 },
          }),
          new Table({
            rows: [headerRow, ...dataRows],
            width: { size: 10000, type: WidthType.DXA },
          }),
        ],
      }],
    });

    const buffer = await Packer.toBuffer(doc);
    return Buffer.from(buffer);
  }
}
