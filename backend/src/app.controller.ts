import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { AppService } from './app.service.js';

@ApiTags('Health')
@Controller('health')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({
    summary: 'Check API health status',
  })
  @ApiResponse({
    status: 200,
    description: 'API is running successfully',
  })
  getHealth() {
    return this.appService.getHealth();
  }
}
