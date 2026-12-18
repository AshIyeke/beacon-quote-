export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          action: string
          actor: string | null
          created_at: string
          details: NonNullable<Json>
          entity: string
          entity_id: string | null
          id: number
        }
        ComputedFields: never
        Insert: {
          action: string
          actor?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity: string
          entity_id?: string | null
          id?: never
        }
        Update: {
          action?: string
          actor?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity?: string
          entity_id?: string | null
          id?: never
        }
        Relationships: [
          {
            foreignKeyName: "activity_log_actor_fkey"
            columns: ["actor"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      client_types: {
        Row: {
          active: boolean
          billing: string
          currency: string
          description: string | null
          id: string
          name: string
          payment_schedule: NonNullable<Json>
          payment_terms: string | null
          show_po_number: boolean
          show_wht: boolean
          slug: string
          sort: number
          tax_label: string | null
          tax_rate: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          billing?: string
          currency?: string
          description?: string | null
          id?: string
          name: string
          payment_schedule?: NonNullable<Json>
          payment_terms?: string | null
          show_po_number?: boolean
          show_wht?: boolean
          slug: string
          sort?: number
          tax_label?: string | null
          tax_rate?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          billing?: string
          currency?: string
          description?: string | null
          id?: string
          name?: string
          payment_schedule?: NonNullable<Json>
          payment_terms?: string | null
          show_po_number?: boolean
          show_wht?: boolean
          slug?: string
          sort?: number
          tax_label?: string | null
          tax_rate?: number
          updated_at?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          address: string | null
          business_name: string | null
          client_type_id: string | null
          contact_name: string
          created_at: string
          email: string | null
          id: string
          notes: string | null
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          business_name?: string | null
          client_type_id?: string | null
          contact_name: string
          created_at?: string
          email?: string | null
          id?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          business_name?: string | null
          client_type_id?: string | null
          contact_name?: string
          created_at?: string
          email?: string | null
          id?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clients_client_type_id_fkey"
            columns: ["client_type_id"]
            isOneToOne: false
            referencedRelation: "client_types"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          about: string | null
          budget: string | null
          business_name: string | null
          created_at: string
          email: string
          id: string
          name: string
          phone: string | null
          services: string[]
          start_timing: string | null
          status: string
          topic: string | null
        }
        ComputedFields: never
        Insert: {
          about?: string | null
          budget?: string | null
          business_name?: string | null
          created_at?: string
          email: string
          id?: string
          name: string
          phone?: string | null
          services?: string[]
          start_timing?: string | null
          status?: string
          topic?: string | null
        }
        Update: {
          about?: string | null
          budget?: string | null
          business_name?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
          services?: string[]
          start_timing?: string | null
          status?: string
          topic?: string | null
        }
        Relationships: []
      }
      package_items: {
        Row: {
          package_id: string
          qty: number
          service_id: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          package_id: string
          qty?: number
          service_id: string
          sort?: number
        }
        Update: {
          package_id?: string
          qty?: number
          service_id?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "package_items_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      packages: {
        Row: {
          active: boolean
          billing: string
          client_description: string | null
          created_at: string
          id: string
          name: string
          price_override: number | null
          sort: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          billing?: string
          client_description?: string | null
          created_at?: string
          id?: string
          name: string
          price_override?: number | null
          sort?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          billing?: string
          client_description?: string | null
          created_at?: string
          id?: string
          name?: string
          price_override?: number | null
          sort?: number
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          due_on: string | null
          id: string
          label: string
          paid_at: string | null
          provider: string | null
          provider_ref: string | null
          quote_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          due_on?: string | null
          id?: string
          label: string
          paid_at?: string | null
          provider?: string | null
          provider_ref?: string | null
          quote_id: string
          status?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          due_on?: string | null
          id?: string
          label?: string
          paid_at?: string | null
          provider?: string | null
          provider_ref?: string | null
          quote_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          role?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      quote_counters: {
        Row: {
          last_number: number
          year: number
        }
        ComputedFields: never
        Insert: {
          last_number?: number
          year: number
        }
        Update: {
          last_number?: number
          year?: number
        }
        Relationships: []
      }
      quote_lines: {
        Row: {
          description: string | null
          id: string
          name: string
          option_id: string | null
          qty: number
          quote_id: string
          service_id: string | null
          sort: number
          unit: string
          unit_cost: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: string
          name: string
          option_id?: string | null
          qty?: number
          quote_id: string
          service_id?: string | null
          sort?: number
          unit?: string
          unit_cost?: number
          unit_price?: number
        }
        Update: {
          description?: string | null
          id?: string
          name?: string
          option_id?: string | null
          qty?: number
          quote_id?: string
          service_id?: string | null
          sort?: number
          unit?: string
          unit_cost?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "quote_lines_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "quote_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_lines_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_lines_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_options: {
        Row: {
          description: string | null
          id: string
          is_recommended: boolean
          name: string
          quote_id: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: string
          is_recommended?: boolean
          name: string
          quote_id: string
          sort?: number
        }
        Update: {
          description?: string | null
          id?: string
          is_recommended?: boolean
          name?: string
          quote_id?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "quote_options_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_text: {
        Row: {
          body: string
          id: string
          kind: string
          quote_id: string
          sort: number
          title: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          id?: string
          kind: string
          quote_id: string
          sort?: number
          title?: string | null
        }
        Update: {
          body?: string
          id?: string
          kind?: string
          quote_id?: string
          sort?: number
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quote_text_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_versions: {
        Row: {
          change_note: string | null
          created_at: string
          created_by: string | null
          id: string
          quote_id: string
          snapshot: NonNullable<Json>
          version: number
        }
        ComputedFields: never
        Insert: {
          change_note?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          quote_id: string
          snapshot: NonNullable<Json>
          version: number
        }
        Update: {
          change_note?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          quote_id?: string
          snapshot?: NonNullable<Json>
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "quote_versions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_versions_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          accepted_at: string | null
          accepted_by_name: string | null
          client_id: string | null
          client_type_id: string | null
          created_at: string
          created_by: string | null
          currency: string
          current_version: number
          discount_pct: number
          first_viewed_at: string | null
          fx_rate: number
          id: string
          internal_notes: string | null
          lead_id: string | null
          number: string
          payment_schedule: NonNullable<Json>
          po_number: string | null
          public_token: string
          selected_option_id: string | null
          sent_at: string | null
          status: string
          summary: string | null
          surcharge_pct: number
          switches: NonNullable<Json>
          tax_label: string | null
          tax_rate: number
          title: string
          updated_at: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by_name?: string | null
          client_id?: string | null
          client_type_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          current_version?: number
          discount_pct?: number
          first_viewed_at?: string | null
          fx_rate?: number
          id?: string
          internal_notes?: string | null
          lead_id?: string | null
          number: string
          payment_schedule?: NonNullable<Json>
          po_number?: string | null
          public_token?: string
          selected_option_id?: string | null
          sent_at?: string | null
          status?: string
          summary?: string | null
          surcharge_pct?: number
          switches?: NonNullable<Json>
          tax_label?: string | null
          tax_rate?: number
          title?: string
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          accepted_at?: string | null
          accepted_by_name?: string | null
          client_id?: string | null
          client_type_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          current_version?: number
          discount_pct?: number
          first_viewed_at?: string | null
          fx_rate?: number
          id?: string
          internal_notes?: string | null
          lead_id?: string | null
          number?: string
          payment_schedule?: NonNullable<Json>
          po_number?: string | null
          public_token?: string
          selected_option_id?: string | null
          sent_at?: string | null
          status?: string
          summary?: string | null
          surcharge_pct?: number
          switches?: NonNullable<Json>
          tax_label?: string | null
          tax_rate?: number
          title?: string
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quotes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_client_type_id_fkey"
            columns: ["client_type_id"]
            isOneToOne: false
            referencedRelation: "client_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_selected_option_fk"
            columns: ["selected_option_id"]
            isOneToOne: false
            referencedRelation: "quote_options"
            referencedColumns: ["id"]
          },
        ]
      }
      service_categories: {
        Row: {
          id: string
          name: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          sort?: number
        }
        Update: {
          id?: string
          name?: string
          sort?: number
        }
        Relationships: []
      }
      services: {
        Row: {
          active: boolean
          category_id: string | null
          client_description: string | null
          cost: number
          created_at: string
          deliverables: string[]
          id: string
          is_from_price: boolean
          name: string
          price: number
          sort: number
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category_id?: string | null
          client_description?: string | null
          cost?: number
          created_at?: string
          deliverables?: string[]
          id?: string
          is_from_price?: boolean
          name: string
          price?: number
          sort?: number
          unit?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          category_id?: string | null
          client_description?: string | null
          cost?: number
          created_at?: string
          deliverables?: string[]
          id?: string
          is_from_price?: boolean
          name?: string
          price?: number
          sort?: number
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          address: string | null
          ai_usage_markup_pct: number
          bank_details: string | null
          company_name: string
          email: string | null
          fx_rates: NonNullable<Json>
          id: boolean
          late_payment_days: number
          locations: string | null
          logo_url: string | null
          phone: string | null
          quote_prefix: string
          rc_number: string | null
          referral_discount_pct: number
          rush_surcharge_pct: number
          tagline: string | null
          tin: string | null
          updated_at: string
          validity_days: number
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          ai_usage_markup_pct?: number
          bank_details?: string | null
          company_name?: string
          email?: string | null
          fx_rates?: NonNullable<Json>
          id?: boolean
          late_payment_days?: number
          locations?: string | null
          logo_url?: string | null
          phone?: string | null
          quote_prefix?: string
          rc_number?: string | null
          referral_discount_pct?: number
          rush_surcharge_pct?: number
          tagline?: string | null
          tin?: string | null
          updated_at?: string
          validity_days?: number
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          ai_usage_markup_pct?: number
          bank_details?: string | null
          company_name?: string
          email?: string | null
          fx_rates?: NonNullable<Json>
          id?: boolean
          late_payment_days?: number
          locations?: string | null
          logo_url?: string | null
          phone?: string | null
          quote_prefix?: string
          rc_number?: string | null
          referral_discount_pct?: number
          rush_surcharge_pct?: number
          tagline?: string | null
          tin?: string | null
          updated_at?: string
          validity_days?: number
          whatsapp?: string | null
        }
        Relationships: []
      }
      text_blocks: {
        Row: {
          body: string
          id: string
          is_default: boolean
          kind: string
          sort: number
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          id?: string
          is_default?: boolean
          kind: string
          sort?: number
          title?: string | null
          updated_at?: string
        }
        Update: {
          body?: string
          id?: string
          is_default?: boolean
          kind?: string
          sort?: number
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      timeline_phases: {
        Row: {
          client_approves: string | null
          description: string | null
          duration_text: string | null
          id: string
          name: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          client_approves?: string | null
          description?: string | null
          duration_text?: string | null
          id?: string
          name: string
          sort?: number
        }
        Update: {
          client_approves?: string | null
          description?: string | null
          duration_text?: string | null
          id?: string
          name?: string
          sort?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_public_quote: {
        Args: { p_name: string; p_option_id: string; p_token: string }
        Returns: Json
      }
      get_public_quote: { Args: { p_token: string }; Returns: Json }
      is_member: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_owner: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

