import { Body, Controller, HttpCode, Post, Req, Res } from '@nestjs/common';
import type { CookieOptions, Request, Response } from 'express';
import { AuthService, REFRESH_MS } from './auth.service';
import { LoginDto, RegisterDto } from './dto';

const COOKIE = 'refresh_token';
const options: CookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/api/v1/auth',
};

type Session = Awaited<ReturnType<AuthService['login']>>;

function send(res: Response, { refreshToken, ...body }: Session) {
  res.cookie(COOKIE, refreshToken, { ...options, maxAge: REFRESH_MS });
  return body;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return send(res, await this.auth.register(dto));
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return send(res, await this.auth.login(dto));
  }

  @Post('refresh')
  @HttpCode(200)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return send(res, await this.auth.refresh(req.cookies[COOKIE]));
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.cookies[COOKIE]);
    res.clearCookie(COOKIE, options);
  }
}
