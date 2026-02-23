import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@sat/shared';
import { AssetsService } from './assets.service';

@Controller('assets')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AssetsController {
  constructor(private assetsService: AssetsService) {}

  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
    @Query('tagIds') tagIds?: string,
    @Query('assignedToPersonId') assignedToPersonId?: string,
    @Query('assignedToPositionId') assignedToPositionId?: string,
    @Query('condition') condition?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string,
  ) {
    return this.assetsService.findAll({
      search,
      categoryId,
      tagIds: tagIds ? tagIds.split(',') : undefined,
      assignedToPersonId,
      assignedToPositionId,
      condition,
      dateFrom,
      dateTo,
      page: Number(page) || 1,
      limit: Number(limit) || 25,
      sortBy,
      sortOrder: sortOrder as 'ASC' | 'DESC',
    });
  }

  @Get('by-staff/:staffId')
  findByStaff(@Param('staffId') staffId: string) {
    return this.assetsService.findByStaffMember(staffId);
  }

  @Get('by-position/:positionId')
  findByPosition(@Param('positionId') positionId: string) {
    return this.assetsService.findByPosition(positionId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.assetsService.findOne(id);
  }

  @Post()
  @Roles(Role.OPERATOR, Role.ADMIN)
  create(@Body() dto: any) {
    return this.assetsService.create(dto);
  }

  @Patch(':id')
  @Roles(Role.OPERATOR, Role.ADMIN)
  update(@Param('id') id: string, @Body() dto: any) {
    return this.assetsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.assetsService.remove(id);
  }

  @Post(':id/assign')
  @Roles(Role.OPERATOR, Role.ADMIN)
  assign(@Param('id') id: string, @Body() dto: any, @CurrentUser('sub') userId: string) {
    return this.assetsService.assign(id, dto, userId);
  }

  @Post(':id/unassign')
  @Roles(Role.OPERATOR, Role.ADMIN)
  unassign(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.assetsService.unassign(id, userId);
  }
}
