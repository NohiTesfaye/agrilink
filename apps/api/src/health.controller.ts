import { Controller, Get } from '@nestjs/common';
import { CURRENCY } from '@agrilink/shared';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return { status: 'ok', currency: CURRENCY };
  }
}
