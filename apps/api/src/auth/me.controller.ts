import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard, AuthUser, CurrentUser, Roles } from './guards';

@Controller()
@UseGuards(AuthGuard)
export class MeController {
  @Get('auth/me')
  me(@CurrentUser() user: AuthUser) {
    return user;
  }

  @Get('admin/ping')
  @Roles('ADMIN')
  ping() {
    return { status: 'ok' };
  }
}
