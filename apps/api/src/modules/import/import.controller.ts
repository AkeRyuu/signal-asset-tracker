import { Controller, Post, Body, UseGuards, UseInterceptors, UploadedFile, Query } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@sat/shared';
import { ImportService } from './import.service';

@Controller('import')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.OPERATOR, Role.ADMIN)
export class ImportController {
  constructor(private importService: ImportService) {}

  @Post('distribution')
  @UseInterceptors(FileInterceptor('file'))
  parseDistribution(@UploadedFile() file: Express.Multer.File) {
    return this.importService.parseDistribution(file.buffer);
  }

  @Post('distribution/sheet')
  @UseInterceptors(FileInterceptor('file'))
  parseDistributionSheet(
    @UploadedFile() file: Express.Multer.File,
    @Query('sheetIndex') sheetIndex: string,
  ) {
    return this.importService.parseSheet(file.buffer, Number(sheetIndex) || 0);
  }

  @Post('distribution/confirm')
  confirmDistribution(@Body() body: { items: any[] }, @CurrentUser('sub') userId: string) {
    return this.importService.confirmDistribution(body.items, userId);
  }

  @Post('staff-list')
  @UseInterceptors(FileInterceptor('file'))
  parseStaffList(@UploadedFile() file: Express.Multer.File) {
    return this.importService.parseStaffList(file.buffer);
  }

  @Post('staff-list/confirm')
  confirmStaffList(@Body() body: { items: any[] }) {
    return this.importService.confirmStaffList(body.items);
  }
}
