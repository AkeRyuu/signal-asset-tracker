import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@sat/shared';
import { ExportService } from './export.service';

@Controller('export')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.OPERATOR, Role.ADMIN)
export class ExportController {
  constructor(private exportService: ExportService) {}

  @Get('xlsx')
  async exportXlsx(
    @Query() filters: any,
    @Res() res: Response,
  ) {
    const buffer = await this.exportService.generateXlsx(filters);
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="assets_${Date.now()}.xlsx"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  @Get('docx')
  async exportDocx(
    @Query() filters: any,
    @Res() res: Response,
  ) {
    const buffer = await this.exportService.generateDocx(filters);
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="assets_${Date.now()}.docx"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }
}
