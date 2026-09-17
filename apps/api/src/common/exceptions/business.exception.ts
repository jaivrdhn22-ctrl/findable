export enum BusinessErrorCode {
  PG_NOT_FOUND = 'PG_NOT_FOUND',
  FLOOR_NOT_FOUND = 'FLOOR_NOT_FOUND',
  ROOM_NOT_FOUND = 'ROOM_NOT_FOUND',
  SEAT_NOT_FOUND = 'SEAT_NOT_FOUND',
  JOIN_CODE_NOT_FOUND = 'JOIN_CODE_NOT_FOUND',
  JOIN_CODE_EXPIRED = 'JOIN_CODE_EXPIRED',
  JOIN_CODE_USED = 'JOIN_CODE_USED',
  SEAT_NOT_AVAILABLE = 'SEAT_NOT_AVAILABLE',
  MEMBERSHIP_NOT_FOUND = 'MEMBERSHIP_NOT_FOUND',
  MEMBERSHIP_NOT_PENDING = 'MEMBERSHIP_NOT_PENDING',
  FORBIDDEN_PG_ACCESS = 'FORBIDDEN_PG_ACCESS',
  DUPLICATE_FLOOR_NUMBER = 'DUPLICATE_FLOOR_NUMBER',
  DUPLICATE_ROOM_NUMBER = 'DUPLICATE_ROOM_NUMBER',
  DUPLICATE_SEAT_LABEL = 'DUPLICATE_SEAT_LABEL',
  INVALID_MEMBERSHIP_TRANSITION = 'INVALID_MEMBERSHIP_TRANSITION',
  INVALID_SEAT_TRANSITION = 'INVALID_SEAT_TRANSITION',
  CROSS_PG_RESOURCE_ACCESS = 'CROSS_PG_RESOURCE_ACCESS',
  DIGITAL_TWIN_NOT_FOUND = 'DIGITAL_TWIN_NOT_FOUND',
  SEAT_DELETE_BLOCKED = 'SEAT_DELETE_BLOCKED',
  ROOM_DELETE_BLOCKED = 'ROOM_DELETE_BLOCKED',
  FLOOR_DELETE_BLOCKED = 'FLOOR_DELETE_BLOCKED',
  CAPACITY_EXCEEDED = 'CAPACITY_EXCEEDED',
}

export class BusinessException extends Error {
  constructor(
    public readonly code: BusinessErrorCode,
    public readonly message: string,
    public readonly statusCode: number = 400,
  ) {
    super(message);
    this.name = 'BusinessException';
  }

  static notFound(code: BusinessErrorCode, resource: string) {
    return new BusinessException(code, `${resource} not found`, 404);
  }

  static conflict(code: BusinessErrorCode, message: string) {
    return new BusinessException(code, message, 409);
  }

  static forbidden(code: BusinessErrorCode, message: string) {
    return new BusinessException(code, message, 403);
  }

  static badRequest(code: BusinessErrorCode, message: string) {
    return new BusinessException(code, message, 400);
  }
}