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
      signals: {
        Row: {
          created_at: string
          id: string
          matched_phrases: string[]
          observed_at: string
          source: string
          source_ref: string
          tags: Database["public"]["Enums"]["solo_tag"][]
          venue_id: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          matched_phrases?: string[]
          observed_at: string
          source: string
          source_ref: string
          tags?: Database["public"]["Enums"]["solo_tag"][]
          venue_id: string
          weight?: number
        }
        Update: {
          created_at?: string
          id?: string
          matched_phrases?: string[]
          observed_at?: string
          source?: string
          source_ref?: string
          tags?: Database["public"]["Enums"]["solo_tag"][]
          venue_id?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "signals_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      tips: {
        Row: {
          body: string
          created_at: string
          detected_tags: Database["public"]["Enums"]["solo_tag"][]
          id: string
          matched_phrases: string[]
          reviewed_at: string | null
          status: string
          tags: Database["public"]["Enums"]["solo_tag"][]
          venue_id: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          detected_tags?: Database["public"]["Enums"]["solo_tag"][]
          id?: string
          matched_phrases?: string[]
          reviewed_at?: string | null
          status?: string
          tags?: Database["public"]["Enums"]["solo_tag"][]
          venue_id: string
          weight?: number
        }
        Update: {
          body?: string
          created_at?: string
          detected_tags?: Database["public"]["Enums"]["solo_tag"][]
          id?: string
          matched_phrases?: string[]
          reviewed_at?: string | null
          status?: string
          tags?: Database["public"]["Enums"]["solo_tag"][]
          venue_id?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "tips_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venues: {
        Row: {
          address: string | null
          amenity: string
          brand: string | null
          brand_wikidata: string | null
          created_at: string
          cuisine: string[]
          google_place_id: string | null
          id: string
          last_seen_at: string
          lat: number | null
          lng: number | null
          location: unknown
          name: string
          opening_hours: string | null
          osm_id: number
          osm_type: string
          suburb: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          amenity: string
          brand?: string | null
          brand_wikidata?: string | null
          created_at?: string
          cuisine?: string[]
          google_place_id?: string | null
          id?: string
          last_seen_at?: string
          lat?: never
          lng?: never
          location: unknown
          name: string
          opening_hours?: string | null
          osm_id: number
          osm_type: string
          suburb?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          amenity?: string
          brand?: string | null
          brand_wikidata?: string | null
          created_at?: string
          cuisine?: string[]
          google_place_id?: string | null
          id?: string
          last_seen_at?: string
          lat?: never
          lng?: never
          location?: unknown
          name?: string
          opening_hours?: string | null
          osm_id?: number
          osm_type?: string
          suburb?: string | null
          website?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      venue_scores: {
        Row: {
          signal_count: number | null
          solo_score: number | null
          tag_counts: Json | null
          venue_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "signals_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      search_suburbs: {
        Args: { max_results?: number; q: string }
        Returns: {
          max_lat: number
          max_lng: number
          min_lat: number
          min_lng: number
          suburb: string
          venue_count: number
        }[]
      }
      venues_in_bbox: {
        Args: {
          max_lat: number
          max_lng: number
          max_results?: number
          min_lat: number
          min_lng: number
          near_lat?: number
          near_lng?: number
          required_tags?: Database["public"]["Enums"]["solo_tag"][]
          sort?: string
        }
        Returns: {
          amenity: string
          brand_wikidata: string
          cuisine: string[]
          distance_m: number
          id: string
          lat: number
          lng: number
          name: string
          solo_score: number
          suburb: string
          tags: Database["public"]["Enums"]["solo_tag"][]
          website: string
        }[]
      }
    }
    Enums: {
      solo_tag:
        | "counter-seating"
        | "bar-seating"
        | "communal-table"
        | "quick-bite"
        | "no-minimum-spend"
        | "walk-in"
        | "quiet"
        | "solo-mentioned"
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
    Enums: {
      solo_tag: [
        "counter-seating",
        "bar-seating",
        "communal-table",
        "quick-bite",
        "no-minimum-spend",
        "walk-in",
        "quiet",
        "solo-mentioned",
      ],
    },
  },
} as const
