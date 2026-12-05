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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      account_investigations: {
        Row: {
          account_state_snapshot: string
          admin_resolution_notes: string | null
          created_at: string
          evidence_notes: string | null
          id: string
          reason_shown: string
          status: string
          updated_at: string
          user_explanation: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_state_snapshot: string
          admin_resolution_notes?: string | null
          created_at?: string
          evidence_notes?: string | null
          id?: string
          reason_shown: string
          status?: string
          updated_at?: string
          user_explanation: string
          user_id: string
        }
        Update: {
          account_state_snapshot?: string
          admin_resolution_notes?: string | null
          created_at?: string
          evidence_notes?: string | null
          id?: string
          reason_shown?: string
          status?: string
          updated_at?: string
          user_explanation?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_investigations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_support_messages: {
        Row: {
          created_at: string
          escalated_to_admin: boolean
          id: string
          message: string
          request_key: string | null
          role_context: string
          sender: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          escalated_to_admin?: boolean
          id?: string
          message: string
          request_key?: string | null
          role_context?: string
          sender: string
          user_id: string
        }
        Update: {
          created_at?: string
          escalated_to_admin?: boolean
          id?: string
          message?: string
          request_key?: string | null
          role_context?: string
          sender?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_support_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_stops: {
        Row: {
          booking_id: string
          completed_at: string | null
          dropoff_address: string
          id: string
          item_notes: string | null
          recipient_contact: string | null
          recipient_name: string
          status: string
          stop_fare: number
          stop_order: number
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          completed_at?: string | null
          dropoff_address: string
          id?: string
          item_notes?: string | null
          recipient_contact?: string | null
          recipient_name: string
          status?: string
          stop_fare?: number
          stop_order: number
        }
        Update: {
          booking_id?: string
          completed_at?: string | null
          dropoff_address?: string
          id?: string
          item_notes?: string | null
          recipient_contact?: string | null
          recipient_name?: string
          status?: string
          stop_fare?: number
          stop_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "booking_stops_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          base_fare: number
          commission_settled: boolean
          created_at: string
          customer_id: string
          delivery_mode: string
          dropoff_address: string
          fare: number
          holiday_applied: boolean
          id: string
          item_notes: string
          payment_method: string
          pickup_address: string
          request_key: string
          rider_id: string | null
          service_type: string
          status: string
          vehicle_type: string
        }
        ComputedFields: never
        Insert: {
          base_fare: number
          commission_settled?: boolean
          created_at?: string
          customer_id: string
          delivery_mode?: string
          dropoff_address: string
          fare: number
          holiday_applied?: boolean
          id?: string
          item_notes?: string
          payment_method: string
          pickup_address: string
          request_key: string
          rider_id?: string | null
          service_type?: string
          status?: string
          vehicle_type: string
        }
        Update: {
          base_fare?: number
          commission_settled?: boolean
          created_at?: string
          customer_id?: string
          delivery_mode?: string
          dropoff_address?: string
          fare?: number
          holiday_applied?: boolean
          id?: string
          item_notes?: string
          payment_method?: string
          pickup_address?: string
          request_key?: string
          rider_id?: string | null
          service_type?: string
          status?: string
          vehicle_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_rider_id_fkey"
            columns: ["rider_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_stock_monitoring: {
        Row: {
          critical_threshold: number
          id: number
          low_stock_threshold: number
          monitoring_enabled: boolean
          target_stock: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          critical_threshold?: number
          id?: number
          low_stock_threshold?: number
          monitoring_enabled?: boolean
          target_stock?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          critical_threshold?: number
          id?: number
          low_stock_threshold?: number
          monitoring_enabled?: boolean
          target_stock?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budget_stock_monitoring_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_loans: {
        Row: {
          admin_notes: string | null
          approved_at: string | null
          created_at: string
          due_date: string | null
          id: string
          interest_amount: number
          interest_rate: number
          loan_term: string
          principal_amount: number
          request_key: string
          status: string
          term_days: number
          total_repayable: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          approved_at?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          interest_amount: number
          interest_rate?: number
          loan_term?: string
          principal_amount: number
          request_key: string
          status?: string
          term_days?: number
          total_repayable: number
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          approved_at?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          interest_amount?: number
          interest_rate?: number
          loan_term?: string
          principal_amount?: number
          request_key?: string
          status?: string
          term_days?: number
          total_repayable?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_loans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_exempt_emails: {
        Row: {
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      kyc_submissions: {
        Row: {
          admin_notes: string | null
          auto_checked: boolean
          created_at: string
          document_urls: NonNullable<Json>
          id: string
          id_type: string
          masked_id_number: string | null
          selfie_url: string
          status: string
          target_role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          auto_checked?: boolean
          created_at?: string
          document_urls?: NonNullable<Json>
          id?: string
          id_type: string
          masked_id_number?: string | null
          selfie_url: string
          status?: string
          target_role: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          auto_checked?: boolean
          created_at?: string
          document_urls?: NonNullable<Json>
          id?: string
          id_type?: string
          masked_id_number?: string | null
          selfie_url?: string
          status?: string
          target_role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kyc_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mart_products: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          image_url: string
          price: number
          seller_id: string
          stock: number
          title: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          price: number
          seller_id: string
          stock: number
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          price?: number
          seller_id?: string
          stock?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "mart_products_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_payout_methods: {
        Row: {
          account_name: string
          account_number: string
          admin_id: string
          created_at: string
          id: string
          is_default: boolean
          provider_name: string
        }
        ComputedFields: never
        Insert: {
          account_name: string
          account_number: string
          admin_id: string
          created_at?: string
          id?: string
          is_default?: boolean
          provider_name: string
        }
        Update: {
          account_name?: string
          account_number?: string
          admin_id?: string
          created_at?: string
          id?: string
          is_default?: boolean
          provider_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_payout_methods_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_payouts: {
        Row: {
          admin_id: string
          amount: number
          created_at: string
          destination_channel: string
          fee: number
          id: string
          net_amount: number
          recipient_account: string
          recipient_name: string
          reference_number: string
          source_vault: string
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          amount: number
          created_at?: string
          destination_channel: string
          fee?: number
          id?: string
          net_amount: number
          recipient_account: string
          recipient_name: string
          reference_number: string
          source_vault: string
          status?: string
        }
        Update: {
          admin_id?: string
          amount?: number
          created_at?: string
          destination_channel?: string
          fee?: number
          id?: string
          net_amount?: number
          recipient_account?: string
          recipient_name?: string
          reference_number?: string
          source_vault?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_payouts_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_security: {
        Row: {
          admin_id: string
          pin_hash: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          pin_hash: string
        }
        Update: {
          admin_id?: string
          pin_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_security_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          admin_payment_name: string
          admin_payment_note: string
          admin_payment_qr: string | null
          auto_approve_kyc_enabled: boolean
          credit_loan_enabled: boolean
          holiday_label: string | null
          holiday_mode_enabled: boolean
          holiday_rate_bonus: number
          id: number
          loan_interest_rate: number
          long_term_days: number
          max_active_rider_deliveries: number
          min_cod_rider_balance: number
          passenger_ride_enabled: boolean
          permits_confirmed: boolean
          short_term_days: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_payment_name?: string
          admin_payment_note?: string
          admin_payment_qr?: string | null
          auto_approve_kyc_enabled?: boolean
          credit_loan_enabled?: boolean
          holiday_label?: string | null
          holiday_mode_enabled?: boolean
          holiday_rate_bonus?: number
          id?: number
          loan_interest_rate?: number
          long_term_days?: number
          max_active_rider_deliveries?: number
          min_cod_rider_balance?: number
          passenger_ride_enabled?: boolean
          permits_confirmed?: boolean
          short_term_days?: number
          updated_at?: string
        }
        Update: {
          admin_payment_name?: string
          admin_payment_note?: string
          admin_payment_qr?: string | null
          auto_approve_kyc_enabled?: boolean
          credit_loan_enabled?: boolean
          holiday_label?: string | null
          holiday_mode_enabled?: boolean
          holiday_rate_bonus?: number
          id?: number
          loan_interest_rate?: number
          long_term_days?: number
          max_active_rider_deliveries?: number
          min_cod_rider_balance?: number
          passenger_ride_enabled?: boolean
          permits_confirmed?: boolean
          short_term_days?: number
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          contract_signed: boolean
          created_at: string
          deletion_requested_at: string | null
          full_name: string
          hold_until: string | null
          id: string
          kyc_exempt: boolean
          kyc_status: string
          mobile_number: string
          privacy_consent_accepted: boolean
          referred_by: string | null
          referrer_code: string | null
          status_reason: string | null
          wallet_code: string
        }
        ComputedFields: never
        Insert: {
          contract_signed?: boolean
          created_at?: string
          deletion_requested_at?: string | null
          full_name?: string
          hold_until?: string | null
          id: string
          kyc_exempt?: boolean
          kyc_status?: string
          mobile_number?: string
          privacy_consent_accepted?: boolean
          referred_by?: string | null
          referrer_code?: string | null
          status_reason?: string | null
          wallet_code?: string
        }
        Update: {
          contract_signed?: boolean
          created_at?: string
          deletion_requested_at?: string | null
          full_name?: string
          hold_until?: string | null
          id?: string
          kyc_exempt?: boolean
          kyc_status?: string
          mobile_number?: string
          privacy_consent_accepted?: boolean
          referred_by?: string | null
          referrer_code?: string | null
          status_reason?: string | null
          wallet_code?: string
        }
        Relationships: []
      }
      ratings: {
        Row: {
          booking_id: string
          comment: string | null
          created_at: string
          id: string
          reviewer_id: string
          role_reviewed: string
          stars: number
          target_user_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          comment?: string | null
          created_at?: string
          id?: string
          reviewer_id: string
          role_reviewed: string
          stars: number
          target_user_id: string
        }
        Update: {
          booking_id?: string
          comment?: string | null
          created_at?: string
          id?: string
          reviewer_id?: string
          role_reviewed?: string
          stars?: number
          target_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ratings_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_target_user_id_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_badges_credit: {
        Row: {
          active_loan_balance: number
          avg_rating: number
          badge_tier: string
          completed_trips_count: number
          credit_limit: number
          is_loan_eligible: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_loan_balance?: number
          avg_rating?: number
          badge_tier?: string
          completed_trips_count?: number
          credit_limit?: number
          is_loan_eligible?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          active_loan_balance?: number
          avg_rating?: number
          badge_tier?: string
          completed_trips_count?: number
          credit_limit?: number
          is_loan_eligible?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_credit_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: string
          user_id: string
        }
        Update: {
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          admin_message: string | null
          admin_proof_url: string | null
          amount: number
          channel: string
          created_at: string
          id: string
          notes: string | null
          payout_account_name: string | null
          payout_account_number: string | null
          receipt_url: string | null
          reference_number: string
          reviewed_at: string | null
          status: string
          trip_id: string | null
          type: string
          vault_category: string
          vehicle_type: string | null
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          admin_message?: string | null
          admin_proof_url?: string | null
          amount: number
          channel?: string
          created_at?: string
          id?: string
          notes?: string | null
          payout_account_name?: string | null
          payout_account_number?: string | null
          receipt_url?: string | null
          reference_number: string
          reviewed_at?: string | null
          status?: string
          trip_id?: string | null
          type: string
          vault_category?: string
          vehicle_type?: string | null
          wallet_id: string
        }
        Update: {
          admin_message?: string | null
          admin_proof_url?: string | null
          amount?: number
          channel?: string
          created_at?: string
          id?: string
          notes?: string | null
          payout_account_name?: string | null
          payout_account_number?: string | null
          receipt_url?: string | null
          reference_number?: string
          reviewed_at?: string | null
          status?: string
          trip_id?: string | null
          type?: string
          vault_category?: string
          vehicle_type?: string | null
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_transfers: {
        Row: {
          admin_balance_after: number
          admin_balance_before: number
          admin_id: string
          amount: number
          created_at: string
          direction: string
          id: string
          notes: string
          reference_code: string
          target_balance_after: number
          target_user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_balance_after: number
          admin_balance_before: number
          admin_id: string
          amount: number
          created_at?: string
          direction?: string
          id?: string
          notes?: string
          reference_code: string
          target_balance_after: number
          target_user_id: string
        }
        Update: {
          admin_balance_after?: number
          admin_balance_before?: number
          admin_id?: string
          amount?: number
          created_at?: string
          direction?: string
          id?: string
          notes?: string
          reference_code?: string
          target_balance_after?: number
          target_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transfers_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_transfers_target_user_id_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          balance: number
          id: string
          reward_balance: number
          updated_at: string
          user_id: string | null
          vault_type: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          id?: string
          reward_balance?: number
          updated_at?: string
          user_id?: string | null
          vault_type: string
        }
        Update: {
          balance?: number
          id?: string
          reward_balance?: number
          updated_at?: string
          user_id?: string | null
          vault_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_booking: { Args: { p_booking: string }; Returns: undefined }
      admin_review: {
        Args: {
          p_action: string
          p_hold_days?: number
          p_id: string
          p_kind: string
          p_notes: string
        }
        Returns: undefined
      }
      checkout_product: {
        Args: {
          p_address: string
          p_name: string
          p_payment: string
          p_pickup: string
          p_product: string
          p_quantity: number
          p_request: string
        }
        Returns: string
      }
      complete_stop: {
        Args: { p_status: string; p_stop: string }
        Returns: undefined
      }
      configure_budget_stock_monitoring: {
        Args: {
          p_critical_threshold: number
          p_low_stock_threshold: number
          p_monitoring_enabled: boolean
          p_target_stock: number
        }
        Returns: Json
      }
      create_booking: {
        Args: {
          p_payment: string
          p_pickup: string
          p_request: string
          p_service?: string
          p_stops: Json
          p_vehicle: string
        }
        Returns: string
      }
      get_budget_stock_status: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_cash_in_details: {
        Args: Record<PropertyKey, never>
        Returns: {
          account_name: string
          instructions: string
          qr_path: string
        }[]
      }
      get_platform_liquidity: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_public_settings: {
        Args: Record<PropertyKey, never>
        Returns: {
          credit_loan_enabled: boolean
          holiday_label: string
          holiday_mode_enabled: boolean
          holiday_rate_bonus: number
          loan_interest_rate: number
          long_term_days: number
          max_active_rider_deliveries: number
          min_cod_rider_balance: number
          passenger_ride_enabled: boolean
          short_term_days: number
        }[]
      }
      has_role: { Args: { _role: string; _user_id: string }; Returns: boolean }
      list_mart_products: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          created_at: string
          description: string
          has_image: boolean
          id: string
          price: number
          seller_name: string
          stock: number
          title: string
        }[]
      }
      request_account_deletion: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      request_cash_in: {
        Args: {
          p_amount: number
          p_proof_path: string
          p_reference: string
          p_request: string
        }
        Returns: string
      }
      request_cash_out: {
        Args: {
          p_account_name: string
          p_amount: number
          p_gcash_number: string
          p_request: string
        }
        Returns: string
      }
      request_investigation: {
        Args: { p_evidence: string; p_explanation: string }
        Returns: string
      }
      request_wallet_action: {
        Args: {
          p_amount: number
          p_channel: string
          p_reference: string
          p_request: string
          p_type: string
        }
        Returns: string
      }
      review_wallet_request: {
        Args: {
          p_action: string
          p_id: string
          p_message: string
          p_proof_path: string
        }
        Returns: undefined
      }
      set_cash_in_qr: {
        Args: {
          p_account_name: string
          p_instructions: string
          p_qr_path: string
        }
        Returns: undefined
      }
      set_super_admin_budget: {
        Args: { p_new_budget: number; p_notes?: string }
        Returns: number
      }
      submit_kyc: {
        Args: {
          p_documents: Json
          p_id_type: string
          p_last_four: string
          p_role: string
          p_selfie: string
        }
        Returns: string
      }
      submit_rating: {
        Args: { p_booking: string; p_comment: string; p_stars: number }
        Returns: undefined
      }
      super_admin_adjust_wallet_by_code: {
        Args: {
          p_amount: number
          p_direction: string
          p_notes: string
          p_request: string
          p_wallet_code: string
        }
        Returns: number
      }
      transfer_budget_to_user: {
        Args: {
          p_amount: number
          p_notes?: string
          p_reference_code: string
          p_target_user_id: string
        }
        Returns: string
      }
      transfer_user_pitaka: {
        Args: {
          p_amount: number
          p_note: string
          p_recipient_wallet_code: string
          p_request: string
        }
        Returns: string
      }
      transition_booking: {
        Args: { p_booking: string; p_status: string }
        Returns: undefined
      }
      update_my_profile: {
        Args: {
          p_consent: boolean
          p_contract?: boolean
          p_mobile: string
          p_name: string
        }
        Returns: undefined
      }
      update_platform_settings: {
        Args: { p_settings: Json }
        Returns: undefined
      }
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
