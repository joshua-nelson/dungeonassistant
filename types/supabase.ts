export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      campaigns: {
        Row: {
          created_at: string;
          current_session_id: string | null;
          description: string | null;
          dm_user_id: string;
          id: string;
          name: string;
          system: string;
        };
        Insert: {
          created_at?: string;
          current_session_id?: string | null;
          description?: string | null;
          dm_user_id: string;
          id?: string;
          name: string;
          system?: string;
        };
        Update: {
          created_at?: string;
          current_session_id?: string | null;
          description?: string | null;
          dm_user_id?: string;
          id?: string;
          name?: string;
          system?: string;
        };
        Relationships: [
          {
            foreignKeyName: "campaigns_dm_user_id_fkey";
            columns: ["dm_user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fk_current_session";
            columns: ["current_session_id"];
            isOneToOne: false;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          },
        ];
      };
      characters: {
        Row: {
          ac: number;
          aliases: string[];
          campaign_id: string;
          cha: number;
          class: string;
          con: number;
          conditions: string[];
          created_at: string;
          dex: number;
          features: Json;
          hp_current: number;
          hp_max: number;
          id: string;
          initiative_bonus: number;
          int: number;
          is_npc: boolean;
          level: number;
          name: string;
          player_name: string | null;
          portrait_hue: number | null;
          portrait_url: string | null;
          race: string | null;
          saves: Json;
          skills: Json;
          speaker_color: string | null;
          speed: number;
          spell_slots: Json;
          str: number;
          type: string;
          voice_id: string | null;
          wis: number;
        };
        Insert: {
          ac?: number;
          aliases?: string[];
          campaign_id: string;
          cha?: number;
          class: string;
          con?: number;
          conditions?: string[];
          created_at?: string;
          dex?: number;
          features?: Json;
          hp_current?: number;
          hp_max?: number;
          id?: string;
          initiative_bonus?: number;
          int?: number;
          is_npc?: boolean;
          level?: number;
          name: string;
          player_name?: string | null;
          portrait_hue?: number | null;
          portrait_url?: string | null;
          race?: string | null;
          saves?: Json;
          skills?: Json;
          speaker_color?: string | null;
          speed?: number;
          spell_slots?: Json;
          str?: number;
          type?: string;
          voice_id?: string | null;
          wis?: number;
        };
        Update: {
          ac?: number;
          aliases?: string[];
          campaign_id?: string;
          cha?: number;
          class?: string;
          con?: number;
          conditions?: string[];
          created_at?: string;
          dex?: number;
          features?: Json;
          hp_current?: number;
          hp_max?: number;
          id?: string;
          initiative_bonus?: number;
          int?: number;
          is_npc?: boolean;
          level?: number;
          name?: string;
          player_name?: string | null;
          portrait_hue?: number | null;
          portrait_url?: string | null;
          race?: string | null;
          saves?: Json;
          skills?: Json;
          speaker_color?: string | null;
          speed?: number;
          spell_slots?: Json;
          str?: number;
          type?: string;
          voice_id?: string | null;
          wis?: number;
        };
        Relationships: [
          {
            foreignKeyName: "characters_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
        ];
      };
      encounters: {
        Row: {
          active_turn_idx: number;
          created_at: string;
          ended_at: string | null;
          id: string;
          participants: Json;
          round: number;
          session_id: string;
          status: string;
        };
        Insert: {
          active_turn_idx?: number;
          created_at?: string;
          ended_at?: string | null;
          id?: string;
          participants?: Json;
          round?: number;
          session_id: string;
          status?: string;
        };
        Update: {
          active_turn_idx?: number;
          created_at?: string;
          ended_at?: string | null;
          id?: string;
          participants?: Json;
          round?: number;
          session_id?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "encounters_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          },
        ];
      };
      events: {
        Row: {
          created_at: string;
          id: string;
          refs: Json;
          session_id: string;
          session_ts: number | null;
          summary: string;
          type: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          refs?: Json;
          session_id: string;
          session_ts?: number | null;
          summary: string;
          type: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          refs?: Json;
          session_id?: string;
          session_ts?: number | null;
          summary?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "events_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          },
        ];
      };
      handouts: {
        Row: {
          campaign_id: string;
          content: string | null;
          created_at: string;
          id: string;
          revealed_at: string | null;
          title: string | null;
          type: string;
          url: string | null;
        };
        Insert: {
          campaign_id: string;
          content?: string | null;
          created_at?: string;
          id?: string;
          revealed_at?: string | null;
          title?: string | null;
          type: string;
          url?: string | null;
        };
        Update: {
          campaign_id?: string;
          content?: string | null;
          created_at?: string;
          id?: string;
          revealed_at?: string | null;
          title?: string | null;
          type?: string;
          url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "handouts_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
        ];
      };
      memory_chunks: {
        Row: {
          campaign_id: string;
          created_at: string;
          embed_model: string;
          embedding: string | null;
          fts: unknown;
          id: string;
          source_id: string | null;
          source_type: string;
          summary: string | null;
          text: string;
        };
        Insert: {
          campaign_id: string;
          created_at?: string;
          embed_model?: string;
          embedding?: string | null;
          fts?: unknown;
          id?: string;
          source_id?: string | null;
          source_type: string;
          summary?: string | null;
          text: string;
        };
        Update: {
          campaign_id?: string;
          created_at?: string;
          embed_model?: string;
          embedding?: string | null;
          fts?: unknown;
          id?: string;
          source_id?: string | null;
          source_type?: string;
          summary?: string | null;
          text?: string;
        };
        Relationships: [
          {
            foreignKeyName: "memory_chunks_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
        ];
      };
      npc_agents: {
        Row: {
          character_id: string;
          created_at: string;
          elevenlabs_voice_id: string | null;
          goals: string | null;
          id: string;
          knowledge_scope: Json;
          personality: string | null;
          secrets: string | null;
          speech_style: string | null;
        };
        Insert: {
          character_id: string;
          created_at?: string;
          elevenlabs_voice_id?: string | null;
          goals?: string | null;
          id?: string;
          knowledge_scope?: Json;
          personality?: string | null;
          secrets?: string | null;
          speech_style?: string | null;
        };
        Update: {
          character_id?: string;
          created_at?: string;
          elevenlabs_voice_id?: string | null;
          goals?: string | null;
          id?: string;
          knowledge_scope?: Json;
          personality?: string | null;
          secrets?: string | null;
          speech_style?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "npc_agents_character_id_fkey";
            columns: ["character_id"];
            isOneToOne: true;
            referencedRelation: "characters";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string | null;
          email: string | null;
          id: string;
        };
        Insert: {
          created_at?: string;
          display_name?: string | null;
          email?: string | null;
          id: string;
        };
        Update: {
          created_at?: string;
          display_name?: string | null;
          email?: string | null;
          id?: string;
        };
        Relationships: [];
      };
      proper_nouns: {
        Row: {
          campaign_id: string;
          entity_id: string | null;
          id: string;
          term: string;
          type: string;
        };
        Insert: {
          campaign_id: string;
          entity_id?: string | null;
          id?: string;
          term: string;
          type: string;
        };
        Update: {
          campaign_id?: string;
          entity_id?: string | null;
          id?: string;
          term?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "proper_nouns_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
        ];
      };
      relationships: {
        Row: {
          campaign_id: string;
          created_at: string;
          from_entity: string;
          id: string;
          kind: string;
          rationale: string | null;
          to_entity: string;
          value: number;
        };
        Insert: {
          campaign_id: string;
          created_at?: string;
          from_entity: string;
          id?: string;
          kind: string;
          rationale?: string | null;
          to_entity: string;
          value?: number;
        };
        Update: {
          campaign_id?: string;
          created_at?: string;
          from_entity?: string;
          id?: string;
          kind?: string;
          rationale?: string | null;
          to_entity?: string;
          value?: number;
        };
        Relationships: [
          {
            foreignKeyName: "relationships_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
        ];
      };
      rules_chunks: {
        Row: {
          embed_model: string;
          embedding: string | null;
          fts: unknown;
          id: string;
          section: string;
          subsection: string | null;
          text: string;
        };
        Insert: {
          embed_model?: string;
          embedding?: string | null;
          fts?: unknown;
          id?: string;
          section: string;
          subsection?: string | null;
          text: string;
        };
        Update: {
          embed_model?: string;
          embedding?: string | null;
          fts?: unknown;
          id?: string;
          section?: string;
          subsection?: string | null;
          text?: string;
        };
        Relationships: [];
      };
      sessions: {
        Row: {
          campaign_id: string;
          created_at: string;
          ended_at: string | null;
          id: string;
          notes: string | null;
          phase: string;
          session_number: number;
          started_at: string;
          status: string;
          summary_json: Json | null;
          title: string | null;
          token_budget_used: number;
        };
        Insert: {
          campaign_id: string;
          created_at?: string;
          ended_at?: string | null;
          id?: string;
          notes?: string | null;
          phase?: string;
          session_number?: number;
          started_at?: string;
          status?: string;
          summary_json?: Json | null;
          title?: string | null;
          token_budget_used?: number;
        };
        Update: {
          campaign_id?: string;
          created_at?: string;
          ended_at?: string | null;
          id?: string;
          notes?: string | null;
          phase?: string;
          session_number?: number;
          started_at?: string;
          status?: string;
          summary_json?: Json | null;
          title?: string | null;
          token_budget_used?: number;
        };
        Relationships: [
          {
            foreignKeyName: "sessions_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
        ];
      };
      transcript_segments: {
        Row: {
          annotations: Json;
          created_at: string;
          duration_ms: number | null;
          gate_flags: Json | null;
          id: string;
          session_id: string;
          speaker_id: string | null;
          speaker_label: string | null;
          started_at: string;
          text: string;
        };
        Insert: {
          annotations?: Json;
          created_at?: string;
          duration_ms?: number | null;
          gate_flags?: Json | null;
          id?: string;
          session_id: string;
          speaker_id?: string | null;
          speaker_label?: string | null;
          started_at?: string;
          text: string;
        };
        Update: {
          annotations?: Json;
          created_at?: string;
          duration_ms?: number | null;
          gate_flags?: Json | null;
          id?: string;
          session_id?: string;
          speaker_id?: string | null;
          speaker_label?: string | null;
          started_at?: string;
          text?: string;
        };
        Relationships: [
          {
            foreignKeyName: "transcript_segments_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "transcript_segments_speaker_id_fkey";
            columns: ["speaker_id"];
            isOneToOne: false;
            referencedRelation: "characters";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      session_owner: {
        Args: { sid: string };
        Returns: string;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;
type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends { Row: infer R }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends { Insert: infer I }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends { Update: infer U }
      ? U
      : never
    : never;
