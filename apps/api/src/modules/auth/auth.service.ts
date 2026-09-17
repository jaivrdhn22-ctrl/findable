import {
  Inject,
  Injectable,
  UnauthorizedException,
  BadRequestException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { createHash, randomInt } from 'crypto';
import { Role } from '@prisma/client';
import { RequestOtpDto } from './dto/login-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { UsersService } from '../users/users.service';
import { TokenService } from './token.service';
import { OTP_PROVIDER, OtpProvider } from './providers/otp-provider.interface';

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_COOLDOWN_MS = 60 * 1000;
@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly tokenService: TokenService,
    @Inject(OTP_PROVIDER) private readonly otpProvider: OtpProvider,
  ) {}

  async requestOtp(dto: RequestOtpDto) {
    const phone = this.normalizePhone(dto.phone);
    const role = dto.role ?? Role.TENANT;

    const existing = await this.usersService.findByPhone(phone);
    const user = existing ?? (await this.usersService.findOrCreateByPhone(phone, role));

    if (user.otpExpiresAt) {
      const lastSentAt = new Date(user.otpExpiresAt.getTime() - OTP_TTL_MS);
      if (Date.now() - lastSentAt.getTime() < OTP_COOLDOWN_MS) {
        throw new HttpException(
          'Please wait before requesting another OTP',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    }

    const otpCode = this.generateOtpCode();
    const otpHash = this.hashOtp(otpCode);
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    await this.usersService.setOtp(user.id, otpHash, expiresAt);
    await this.otpProvider.sendOtp(phone, otpCode);

    return {
      message: 'OTP sent successfully',
      phone,
      expiresInSeconds: OTP_TTL_MS / 1000,
    };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const phone = this.normalizePhone(dto.phone);
    const user = await this.usersService.findByPhone(phone);

    if (!user || !user.otpCode || !user.otpExpiresAt) {
      throw new UnauthorizedException('Invalid or expired OTP code');
    }

    if (user.otpExpiresAt < new Date()) {
      await this.usersService.clearOtp(user.id);
      throw new UnauthorizedException('Invalid or expired OTP code');
    }

    const submittedHash = this.hashOtp(dto.otpCode);
    if (submittedHash !== user.otpCode) {
      throw new UnauthorizedException('Invalid or expired OTP code');
    }

    await this.usersService.clearOtp(user.id);

    const accessToken = this.tokenService.signAccessToken(user.id, user.phone);
    const refreshToken = await this.tokenService.issueRefreshToken(user.id);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        role: user.role,
      },
    };
  }

  async refreshToken(refreshToken: string) {
    if (!refreshToken) {
      throw new BadRequestException('Refresh token is required');
    }

    const rotated = await this.tokenService.rotateRefreshToken(refreshToken);
    const user = await this.usersService.findById(rotated.userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      accessToken: rotated.accessToken,
      refreshToken: rotated.refreshToken,
    };
  }

  async logout(refreshToken: string | undefined, userId: string) {
    if (refreshToken) {
      await this.tokenService.revokeRefreshToken(refreshToken);
    } else {
      await this.tokenService.revokeAllUserTokens(userId);
    }

    return { message: 'Logged out successfully' };
  }

  async getMe(userId: string) {
    const { user, ownedPgCount, activeMembershipCount } =
      await this.usersService.getSessionSummary(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      id: user.id,
      phone: user.phone,
      name: user.name,
      role: user.role,
      ownedPgCount,
      activeMembershipCount,
    };
  }

  private generateOtpCode(): string {
    return randomInt(100000, 999999).toString();
  }

  private hashOtp(code: string): string {
    return createHash('sha256').update(code).digest('hex');
  }

  private normalizePhone(phone: string): string {
    return phone.trim();
  }
}
