export type Amenity = { id: string; name: string; icon?: string | null };

export type Room = {
  id: string;
  name: string;
  capacity: number;
  status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
  amenities: Amenity[];
};

export type AvailabilityRoom = Room & {
  is_available: boolean;
  availability_status: string;
};

export type Booking = {
  id: string;
  room_id: string | null;
  room_name_snapshot?: string | null;
  room_capacity_snapshot?: number | null;
  start_time: string;
  end_time: string;
  created_at?: string;
  updated_at?: string;
  status: "ACTIVE" | "CANCELLED" | "COMPLETED";
  source: "WEB" | "SLACK" | "ADMIN";
  rooms?: {
    id?: string;
    name: string;
    capacity?: number;
    status?: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
  } | null;
};

export type BookingEditForm = {
  id: string;
  room_id: string;
  start_time: string;
  end_time: string;
};

export type BookingPayload = {
  room_id: string;
  start_time: string;
  end_time: string;
  source: "WEB";
};
