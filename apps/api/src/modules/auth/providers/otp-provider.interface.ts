export const OTP_PROVIDER = Symbol('OTP_PROVIDER');

export interface OtpDeliveryResult {
  delivered: boolean;
  providerName: string;
}

export interface OtpProvider {
  readonly name: string;
  sendOtp(phone: string, code: string): Promise<OtpDeliveryResult>;
}
