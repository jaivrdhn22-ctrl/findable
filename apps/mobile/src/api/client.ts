import {
  ApiResponse,
  PG,
  BlueprintData,
  DigitalTwinConfig,
  Membership,
  JoinCode,
  MembershipStatus,
  JoinCodeStatus,
  SeatStatus,
  GenderType,
  RoomType,
  CreatePgRequest,
  UpdatePgRequest,
  CreateFloorRequest,
  UpdateFloorRequest,
  CreateRoomRequest,
  UpdateRoomRequest,
  CreateSeatRequest,
  UpdateSeatRequest,
  CreateJoinCodeRequest,
  SubmitJoinRequestRequest,
  ReviewJoinRequestRequest,
  JoinRequestResponse,
  JoinCodeResponse,
  ValidateJoinCodeResponse,
  PgJoinRequest,
  ReviewJoinRequestResponse,
} from '@findable/shared-types';

declare const process: any;

const API_BASE_URL = (typeof process !== 'undefined' && process.env?.API_BASE_URL) || 'http://localhost:3000/api/v1';

export class ApiClient {
  private static token: string | null = null;

  static setAuthToken(token: string | null) {
    this.token = token;
  }

  static async request<T = any>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      const json = await response.json();
      return json;
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Network request failed',
      };
    }
  }

  // Auth API
  static requestOtp(phone: string) {
    return this.request('/auth/request-otp', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    });
  }

  static verifyOtp(phone: string, otpCode: string) {
    return this.request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, otpCode }),
    });
  }

  // PG CRUD
  static createPg(data: CreatePgRequest) {
    return this.request<PG>('/pgs', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static fetchPgs() {
    return this.request<PG[]>('/pgs');
  }

  static fetchPg(pgId: string) {
    return this.request<PG>(`/pgs/${pgId}`);
  }

  static updatePg(pgId: string, data: UpdatePgRequest) {
    return this.request<PG>(`/pgs/${pgId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  static deletePg(pgId: string) {
    return this.request(`/pgs/${pgId}`, {
      method: 'DELETE',
    });
  }

  // Floor CRUD
  static createFloor(pgId: string, data: CreateFloorRequest) {
    return this.request(`/pgs/${pgId}/floors`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static fetchFloors(pgId: string) {
    return this.request(`/pgs/${pgId}/floors`);
  }

  static fetchFloor(pgId: string, floorId: string) {
    return this.request(`/pgs/${pgId}/floors/${floorId}`);
  }

  static updateFloor(pgId: string, floorId: string, data: UpdateFloorRequest) {
    return this.request(`/pgs/${pgId}/floors/${floorId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  static deleteFloor(pgId: string, floorId: string) {
    return this.request(`/pgs/${pgId}/floors/${floorId}`, {
      method: 'DELETE',
    });
  }

  // Room CRUD
  static createRoom(pgId: string, floorId: string, data: CreateRoomRequest) {
    return this.request(`/pgs/${pgId}/floors/${floorId}/rooms`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static fetchRooms(pgId: string, floorId: string) {
    return this.request(`/pgs/${pgId}/floors/${floorId}/rooms`);
  }

  static fetchRoom(pgId: string, floorId: string, roomId: string) {
    return this.request(`/pgs/${pgId}/floors/${floorId}/rooms/${roomId}`);
  }

  static updateRoom(pgId: string, floorId: string, roomId: string, data: UpdateRoomRequest) {
    return this.request(`/pgs/${pgId}/floors/${floorId}/rooms/${roomId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  static deleteRoom(pgId: string, floorId: string, roomId: string) {
    return this.request(`/pgs/${pgId}/floors/${floorId}/rooms/${roomId}`, {
      method: 'DELETE',
    });
  }

  // Seat CRUD
  static createSeat(pgId: string, floorId: string, roomId: string, data: CreateSeatRequest) {
    return this.request(`/pgs/${pgId}/floors/${floorId}/rooms/${roomId}/seats`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static fetchSeats(pgId: string, floorId: string, roomId: string) {
    return this.request(`/pgs/${pgId}/floors/${floorId}/rooms/${roomId}/seats`);
  }

  static fetchSeat(pgId: string, floorId: string, roomId: string, seatId: string) {
    return this.request(`/pgs/${pgId}/floors/${floorId}/rooms/${roomId}/seats/${seatId}`);
  }

  static updateSeat(pgId: string, floorId: string, roomId: string, seatId: string, data: UpdateSeatRequest) {
    return this.request(`/pgs/${pgId}/floors/${floorId}/rooms/${roomId}/seats/${seatId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  static deleteSeat(pgId: string, floorId: string, roomId: string, seatId: string) {
    return this.request(`/pgs/${pgId}/floors/${floorId}/rooms/${roomId}/seats/${seatId}`, {
      method: 'DELETE',
    });
  }

  // Blueprint API
  static fetchBlueprint(pgId: string) {
    return this.request<BlueprintData>(`/pgs/${pgId}/blueprint`);
  }

  static updateBlueprintLayout(pgId: string, floors: any[]) {
    return this.request(`/pgs/${pgId}/blueprint/layout`, {
      method: 'PATCH',
      body: JSON.stringify({ floors }),
    });
  }

  static updateSeatPositions(pgId: string, seatUpdates: { id: string; x: number; y: number }[]) {
    return this.request(`/pgs/${pgId}/blueprint/seats`, {
      method: 'PATCH',
      body: JSON.stringify(seatUpdates),
    });
  }

  // Digital Twin API
  static fetchDigitalTwin(pgId: string) {
    return this.request<DigitalTwinConfig>(`/pgs/${pgId}/digital-twin`);
  }

  static fetchPublicDigitalTwin(pgId: string) {
    return this.request(`/pgs/${pgId}/digital-twin/public`);
  }

  static saveDigitalTwin(pgId: string, digitalTwin: any) {
    return this.request(`/pgs/${pgId}/digital-twin`, {
      method: 'POST',
      body: JSON.stringify({ digitalTwin }),
    });
  }

  static updateDigitalTwinLayout(pgId: string, updates: any[]) {
    return this.request(`/pgs/${pgId}/digital-twin/layout`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  static updateDigitalTwinObject(pgId: string, updates: any[]) {
    return this.request(`/pgs/${pgId}/digital-twin/object`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  // Join Code API
  static generateJoinCode(data: CreateJoinCodeRequest) {
    return this.request<JoinCodeResponse>('/membership/join-code', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static validateJoinCode(code: string) {
    return this.request<ValidateJoinCodeResponse>('/membership/join-code/validate', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  }

  // Join Request API
  static submitJoinRequest(data: SubmitJoinRequestRequest) {
    return this.request<JoinRequestResponse>('/membership/join-request', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Membership Review API (Owner)
  static reviewJoinRequest(data: ReviewJoinRequestRequest) {
    return this.request<ReviewJoinRequestResponse>('/membership/review-request', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static fetchPgJoinRequests(pgId: string) {
    return this.request<PgJoinRequest[]>(`/membership/pg/${pgId}/join-requests`);
  }

  static fetchMembership(membershipId: string) {
    return this.request<Membership>(`/membership/${membershipId}`);
  }

  static fetchMyMemberships() {
    return this.request<Membership[]>('/membership/me/memberships');
  }

  // Membership & Discovery API
  static searchDiscovery(params: Record<string, any>) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/discovery/search?${query}`);
  }
}