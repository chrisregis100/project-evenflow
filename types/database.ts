export type UserRole = "user" | "organizer" | "admin"
export type OrganizerStatus = "none" | "pending" | "approved" | "rejected"
export type EventStatus = "draft" | "published" | "cancelled"
export type OrderStatus = "pending" | "paid" | "failed" | "cancelled"
export type TicketStatus = "valid" | "used" | "cancelled"
export type ScanResult = "ok" | "already_used" | "invalid"

export interface Profile {
  id: string
  role: UserRole
  full_name: string | null
  phone: string | null
  organizer_status: OrganizerStatus
  org_name: string | null
  created_at: string
}

export interface Event {
  id: string
  organizer_id: string
  slug: string
  title: string
  description: string | null
  cover_url: string | null
  location: string | null
  starts_at: string
  ends_at: string | null
  is_public: boolean
  status: EventStatus
  category: string | null
  created_at: string
}

export interface TicketType {
  id: string
  event_id: string
  name: string
  description: string | null
  price_xof: number
  quantity_total: number | null
  quantity_sold: number
  position: number
}

export interface Order {
  id: string
  user_id: string | null
  event_id: string
  customer_name: string
  customer_email: string
  customer_phone: string
  total_xof: number
  status: OrderStatus
  feexpay_reference: string | null
  created_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  ticket_type_id: string
  quantity: number
  unit_price_xof: number
}

export interface Ticket {
  id: string
  order_id: string
  ticket_type_id: string
  event_id: string
  code: string
  status: TicketStatus
  checked_in_at: string | null
  checked_in_by: string | null
}

export interface ScanLog {
  id: string
  ticket_id: string
  scanned_by: string
  result: ScanResult
  scanned_at: string
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          role: UserRole
          full_name: string | null
          phone: string | null
          organizer_status: OrganizerStatus
          org_name: string | null
          created_at: string
        }
        Insert: {
          id: string
          role: UserRole
          full_name?: string | null
          phone?: string | null
          organizer_status?: OrganizerStatus
          org_name?: string | null
        }
        Update: {
          role?: UserRole
          full_name?: string | null
          phone?: string | null
          organizer_status?: OrganizerStatus
          org_name?: string | null
        }
        Relationships: []
      }
      events: {
        Row: {
          id: string
          organizer_id: string
          slug: string
          title: string
          description: string | null
          cover_url: string | null
          location: string | null
          starts_at: string
          ends_at: string | null
          is_public: boolean
          status: EventStatus
          category: string | null
          created_at: string
        }
        Insert: {
          id?: string
          organizer_id: string
          slug: string
          title: string
          description?: string | null
          cover_url?: string | null
          location?: string | null
          starts_at: string
          ends_at?: string | null
          is_public?: boolean
          status?: EventStatus
          category?: string | null
        }
        Update: {
          organizer_id?: string
          slug?: string
          title?: string
          description?: string | null
          cover_url?: string | null
          location?: string | null
          starts_at?: string
          ends_at?: string | null
          is_public?: boolean
          status?: EventStatus
          category?: string | null
        }
        Relationships: []
      }
      ticket_types: {
        Row: {
          id: string
          event_id: string
          name: string
          description: string | null
          price_xof: number
          quantity_total: number | null
          quantity_sold: number
          position: number
        }
        Insert: {
          id?: string
          event_id: string
          name: string
          description?: string | null
          price_xof?: number
          quantity_total?: number | null
          position?: number
        }
        Update: {
          event_id?: string
          name?: string
          description?: string | null
          price_xof?: number
          quantity_total?: number | null
          quantity_sold?: number
          position?: number
        }
        Relationships: []
      }
      orders: {
        Row: {
          id: string
          user_id: string | null
          event_id: string
          customer_name: string
          customer_email: string
          customer_phone: string
          total_xof: number
          status: OrderStatus
          feexpay_reference: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          event_id: string
          customer_name: string
          customer_email: string
          customer_phone: string
          total_xof: number
          status?: OrderStatus
          feexpay_reference?: string | null
        }
        Update: {
          user_id?: string | null
          event_id?: string
          customer_name?: string
          customer_email?: string
          customer_phone?: string
          total_xof?: number
          status?: OrderStatus
          feexpay_reference?: string | null
        }
        Relationships: []
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          ticket_type_id: string
          quantity: number
          unit_price_xof: number
        }
        Insert: {
          id?: string
          order_id: string
          ticket_type_id: string
          quantity: number
          unit_price_xof: number
        }
        Update: {
          order_id?: string
          ticket_type_id?: string
          quantity?: number
          unit_price_xof?: number
        }
        Relationships: []
      }
      tickets: {
        Row: {
          id: string
          order_id: string
          ticket_type_id: string
          event_id: string
          code: string
          status: TicketStatus
          checked_in_at: string | null
          checked_in_by: string | null
        }
        Insert: {
          id?: string
          order_id: string
          ticket_type_id: string
          event_id: string
          code: string
          status?: TicketStatus
          checked_in_at?: string | null
          checked_in_by?: string | null
        }
        Update: {
          order_id?: string
          ticket_type_id?: string
          event_id?: string
          code?: string
          status?: TicketStatus
          checked_in_at?: string | null
          checked_in_by?: string | null
        }
        Relationships: []
      }
      scan_logs: {
        Row: {
          id: string
          ticket_id: string
          scanned_by: string
          result: ScanResult
          scanned_at: string
        }
        Insert: {
          id?: string
          ticket_id: string
          scanned_by: string
          result: ScanResult
          scanned_at: string
        }
        Update: {
          ticket_id?: string
          scanned_by?: string
          result?: ScanResult
          scanned_at?: string
        }
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      verify_ticket: {
        Args: { ticket_code: string }
        Returns: {
          ticket_status: "valid" | "used" | "cancelled"
          event_title: string
          event_date: string
          ticket_type_name: string
          checked_in_at: string | null
        } | null
      }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
