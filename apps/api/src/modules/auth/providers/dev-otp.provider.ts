import { Injectable, Logger } from '@nestjs/common';
import { OtpDeliveryResult, OtpProvider } from './otp-provider.interface';

@Injectable()
export class DevOtpProvider implements OtpProvider {
  readonly name = 'dev';

  private readonly logger = new Logger(DevOtpProvider.name);

  async sendOtp(phone: string, code: string): Promise<OtpDeliveryResult> {
    this.logger.log(`[DEV OTP] phone=${phone} code=${code}`);
    return { delivered: true, providerName: this.name };
  }
}
