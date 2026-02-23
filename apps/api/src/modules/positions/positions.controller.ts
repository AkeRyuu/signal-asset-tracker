import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@sat/shared';
import { PositionsService } from './positions.service';

@Controller('positions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PositionsController {
  constructor(private positionsService: PositionsService) {}

  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.positionsService.findAll(search, Number(page) || 1, Number(limit) || 25);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.positionsService.findOne(id);
  }

  @Post()
  @Roles(Role.OPERATOR, Role.ADMIN)
  create(@Body() dto: any) {
    return this.positionsService.create(dto);
  }

  @Patch(':id')
  @Roles(Role.OPERATOR, Role.ADMIN)
  update(@Param('id') id: string, @Body() dto: any) {
    return this.positionsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.positionsService.remove(id);
  }
}
