import { Controller, Get, Post, Put, Query, Param, Body, UseGuards, Request } from '@nestjs/common';
import { DiscoveryService } from './discovery.service';
import { DiscoverySearchDto } from './dto/discovery-search.dto';
import { UpdateDiscoveryProfileDto } from './dto/discovery-profile.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('discovery')
export class DiscoveryController {
  constructor(private readonly discoveryService: DiscoveryService) {}

  @Get('search')
  async searchMarketplace(@Query() query: DiscoverySearchDto) {
    return this.discoveryService.searchMarketplace(query);
  }

  @Get('pg/:pgId/public-blueprint')
  async getPublicBlueprintView(@Param('pgId') pgId: string) {
    return this.discoveryService.getPublicBlueprintView(pgId);
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard)
  async updateTenantProfile(@Request() req: any, @Body() dto: UpdateDiscoveryProfileDto) {
    const tenantId = req.user?.id || 'mock-tenant-id';
    return this.discoveryService.updateTenantProfile(tenantId, dto);
  }

  @Get('roommates')
  async getOptedInProfiles() {
    return this.discoveryService.getOptedInProfiles();
  }
}
