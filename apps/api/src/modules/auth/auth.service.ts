import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RequestOtpDto } from './dto/login-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) { }

  async requestOtp(dto: RequestOtpDto) {
    // TODO: Generate 6-digit OTP code, store in Redis/Database with expiration, and dispatch SMS via Twilio/Fast2SMS
    const dummyOtp = '123456';
    console.log(`[AUTH TODO] OTP ${dummyOtp} generated for phone: ${dto.phone}`);
    return {
      message: 'OTP sent successfully to phone',
      phone: dto.phone,
    };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    // TODO: Verify OTP against stored value, query/create User record in DB, return JWT access + refresh tokens
    if (dto.otpCode !== '123456') {
      throw new UnauthorizedException('Invalid or expired OTP code');
    }

    const payload = {
      sub: 'mock-user-id-123',
      phone: dto.phone,
      role: 'OWNER',
    };

    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    return {
      accessToken,
      refreshToken,
      user: {
        id: payload.sub,
        phone: dto.phone,
        role: payload.role,
        name: 'Demo User',
      },
    };
  }

  async refreshToken(refreshToken: string) {
    // TODO: Validate refresh token and issue new access token
    try {
      const decoded = this.jwtService.verify(refreshToken);
      const newAccessToken = this.jwtService.sign(
        { sub: decoded.sub, phone: decoded.phone, role: decoded.role },
        { expiresIn: '15m' },
      );
      return { accessToken: newAccessToken };
    } catch (err) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
