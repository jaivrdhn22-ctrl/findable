export enum PaymentType {
  RENT = 'RENT',
  DEPOSIT = 'DEPOSIT',
  ELECTRICITY = 'ELECTRICITY',
  OTHER = 'OTHER',
}

export enum UtilityType {
  ELECTRICITY = 'ELECTRICITY',
  WATER = 'WATER',
}

export enum SplitMethod {
  EQUAL = 'EQUAL',
  METERED = 'METERED',
}

export interface Payment {
  id: string;
  membershipId: string;
  type: PaymentType;
  amount: number;
  dueDate: Date | string;
  paidAt?: Date | string | null;
  status: string;
  method?: string | null;
  gatewayRef?: string | null;
  invoiceUrl?: string | null;
  createdAt: Date | string;
}

export interface Agreement {
  id: string;
  membershipId: string;
  documentUrl: string;
  signedAt?: Date | string | null;
  validUntil: Date | string;
  termsSnapshot: Record<string, any>;
  createdAt: Date | string;
}

export interface UtilityCharge {
  id: string;
  roomId: string;
  pgId: string;
  type: UtilityType;
  amount: number;
  billingPeriodStart: Date | string;
  billingPeriodEnd: Date | string;
  splitMethod: SplitMethod;
  createdAt: Date | string;
}
