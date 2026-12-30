export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      account_wallets: {
        Row: {
          balance_raw: number | string | null;
          created_at: string;
          eligibility_checked_at: string | null;
          eligibility_status: "unknown" | "eligible" | "ineligible" | "error";
          id: string;
          is_primary: boolean;
          network: "devnet";
          token_decimals: number | null;
          updated_at: string;
          user_id: string;
          verified_at: string;
          wallet_address: string;
        };
        Insert: {
          balance_raw?: number | string | null;
          created_at?: string;
          eligibility_checked_at?: string | null;
          eligibility_status?: "unknown" | "eligible" | "ineligible" | "error";
          id?: string;
          is_primary?: boolean;
          network?: "devnet";
          token_decimals?: number | null;
          updated_at?: string;
          user_id: string;
          verified_at: string;
          wallet_address: string;
        };
        Update: {
          balance_raw?: number | string | null;
          created_at?: string;
          eligibility_checked_at?: string | null;
          eligibility_status?: "unknown" | "eligible" | "ineligible" | "error";
          id?: string;
          is_primary?: boolean;
          network?: "devnet";
          token_decimals?: number | null;
          updated_at?: string;
          user_id?: string;
          verified_at?: string;
          wallet_address?: string;
        };
        Relationships: [];
      };
      wallet_link_challenges: {
        Row: {
          created_at: string;
          expires_at: string;
          failed_attempts: number;
          id: string;
          issued_at: string;
          message_version: number;
          network: "devnet";
          nonce: string;
          used_at: string | null;
          user_id: string;
          wallet_address: string;
        };
        Insert: {
          created_at?: string;
          expires_at: string;
          failed_attempts?: number;
          id?: string;
          issued_at?: string;
          message_version?: number;
          network?: "devnet";
          nonce: string;
          used_at?: string | null;
          user_id: string;
          wallet_address: string;
        };
        Update: {
          created_at?: string;
          expires_at?: string;
          failed_attempts?: number;
          id?: string;
          issued_at?: string;
          message_version?: number;
          network?: "devnet";
          nonce?: string;
          used_at?: string | null;
          user_id?: string;
          wallet_address?: string;
        };
        Relationships: [];
      };
      security_events: {
        Row: {
          created_at: string;
          entity_id: string | null;
          entity_type: string;
          event_type: string;
          game_id: string | null;
          id: string;
          metadata: Json;
          user_id: string | null;
        };
        Insert: {
          created_at?: string;
          entity_id?: string | null;
          entity_type: string;
          event_type: string;
          game_id?: string | null;
          id?: string;
          metadata?: Json;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          entity_id?: string | null;
          entity_type?: string;
          event_type?: string;
          game_id?: string | null;
          id?: string;
          metadata?: Json;
          user_id?: string | null;
        };
        Relationships: [];
      };
      game_scores: {
        Row: {
          created_at: string;
          game_id: string;
          id: string;
          is_personal_best: boolean;
          score: number;
          session_id: string;
          user_id: string;
          validation_reason: string | null;
          validation_status: "pending" | "valid" | "flagged" | "rejected";
        };
        Insert: {
          created_at?: string;
          game_id: string;
          id?: string;
          is_personal_best?: boolean;
          score: number;
          session_id: string;
          user_id: string;
          validation_reason?: string | null;
          validation_status?: "pending" | "valid" | "flagged" | "rejected";
        };
        Update: {
          created_at?: string;
          game_id?: string;
          id?: string;
          is_personal_best?: boolean;
          score?: number;
          session_id?: string;
          user_id?: string;
          validation_reason?: string | null;
          validation_status?: "pending" | "valid" | "flagged" | "rejected";
        };
        Relationships: [];
      };
      game_sessions: {
        Row: {
          client_version: string | null;
          created_at: string;
          ended_at: string | null;
          game_id: string;
          id: string;
          started_at: string;
          start_token: string;
          status: "started" | "completed" | "abandoned" | "invalid";
          triathlon_id: string | null;
          triathlon_position: number | null;
          user_id: string;
        };
        Insert: {
          client_version?: string | null;
          created_at?: string;
          ended_at?: string | null;
          game_id: string;
          id?: string;
          started_at?: string;
          start_token: string;
          status?: "started" | "completed" | "abandoned" | "invalid";
          triathlon_id?: string | null;
          triathlon_position?: number | null;
          user_id: string;
        };
        Update: {
          client_version?: string | null;
          created_at?: string;
          ended_at?: string | null;
          game_id?: string;
          id?: string;
          started_at?: string;
          start_token?: string;
          status?: "started" | "completed" | "abandoned" | "invalid";
          triathlon_id?: string | null;
          triathlon_position?: number | null;
          user_id?: string;
        };
        Relationships: [];
      };
      game_comments: {
        Row: {
          body: string;
          created_at: string;
          game_id: string;
          id: string;
          status: "visible" | "hidden" | "removed";
          updated_at: string;
          user_id: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          game_id: string;
          id?: string;
          status?: "visible" | "hidden" | "removed";
          updated_at?: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          game_id?: string;
          id?: string;
          status?: "visible" | "hidden" | "removed";
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      game_favorites: {
        Row: { created_at: string; game_id: string; id: string; user_id: string };
        Insert: { created_at?: string; game_id: string; id?: string; user_id: string };
        Update: { created_at?: string; game_id?: string; id?: string; user_id?: string };
        Relationships: [];
      };
      game_likes: {
        Row: { created_at: string; game_id: string; id: string; user_id: string };
        Insert: { created_at?: string; game_id: string; id?: string; user_id: string };
        Update: { created_at?: string; game_id?: string; id?: string; user_id?: string };
        Relationships: [];
      };
      game_plays: {
        Row: {
          created_at: string;
          event_id: string;
          game_id: string;
          id: string;
          session_id: string | null;
          user_id: string | null;
        };
        Insert: {
          created_at?: string;
          event_id: string;
          game_id: string;
          id?: string;
          session_id?: string | null;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          event_id?: string;
          game_id?: string;
          id?: string;
          session_id?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      game_views: {
        Row: {
          created_at: string;
          event_id: string;
          game_id: string;
          id: string;
          session_id: string | null;
          user_id: string | null;
        };
        Insert: {
          created_at?: string;
          event_id: string;
          game_id: string;
          id?: string;
          session_id?: string | null;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          event_id?: string;
          game_id?: string;
          id?: string;
          session_id?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      games: {
        Row: {
          category: string;
          created_at: string;
          creator_name: string | null;
          description: string | null;
          id: string;
          is_active: boolean;
          max_score_jump_multiplier: number | null;
          max_reasonable_score: number | null;
          max_session_seconds: number | null;
          min_session_seconds: number | null;
          min_valid_score: number | null;
          product_source: "legacy" | "triathlon" | "mega_battle";
          score_direction: "higher_is_better";
          slug: string;
          status: "active" | "draft" | "archived";
          thumbnail_url: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          category: string;
          created_at?: string;
          creator_name?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          max_score_jump_multiplier?: number | null;
          max_reasonable_score?: number | null;
          max_session_seconds?: number | null;
          min_session_seconds?: number | null;
          min_valid_score?: number | null;
          product_source?: "legacy" | "triathlon" | "mega_battle";
          score_direction?: "higher_is_better";
          slug: string;
          status?: "active" | "draft" | "archived";
          thumbnail_url?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          creator_name?: string | null;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          max_score_jump_multiplier?: number | null;
          max_reasonable_score?: number | null;
          max_session_seconds?: number | null;
          min_session_seconds?: number | null;
          min_valid_score?: number | null;
          product_source?: "legacy" | "triathlon" | "mega_battle";
          score_direction?: "higher_is_better";
          slug?: string;
          status?: "active" | "draft" | "archived";
          thumbnail_url?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          display_name: string | null;
          id: string;
          meme_rank: string;
          role: "user" | "moderator" | "admin" | "super_admin";
          updated_at: string;
          user_id: string;
          username: string | null;
          wallet_address: string | null;
          xp: number;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          display_name?: string | null;
          id?: string;
          meme_rank?: string;
          role?: "user" | "moderator" | "admin" | "super_admin";
          updated_at?: string;
          user_id: string;
          username?: string | null;
          wallet_address?: string | null;
          xp?: number;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          display_name?: string | null;
          id?: string;
          meme_rank?: string;
          role?: "user" | "moderator" | "admin" | "super_admin";
          updated_at?: string;
          user_id?: string;
          username?: string | null;
          wallet_address?: string | null;
          xp?: number;
        };
        Relationships: [];
      };
      player_game_stats: {
        Row: {
          best_score: number;
          completed_runs: number;
          game_id: string;
          id: string;
          last_played_at: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          best_score?: number;
          completed_runs?: number;
          game_id: string;
          id?: string;
          last_played_at?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          best_score?: number;
          completed_runs?: number;
          game_id?: string;
          id?: string;
          last_played_at?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      recently_played: {
        Row: {
          game_id: string;
          id: string;
          last_played_at: string;
          play_count: number;
          user_id: string;
        };
        Insert: {
          game_id: string;
          id?: string;
          last_played_at?: string;
          play_count?: number;
          user_id: string;
        };
        Update: {
          game_id?: string;
          id?: string;
          last_played_at?: string;
          play_count?: number;
          user_id?: string;
        };
        Relationships: [];
      };
      triathlon_entries: {
        Row: {
          completed_at: string | null;
          current_stage: number;
          id: string;
          started_at: string;
          status: "active" | "completed";
          triathlon_id: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          completed_at?: string | null;
          current_stage?: number;
          id?: string;
          started_at?: string;
          status?: "active" | "completed";
          triathlon_id: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          completed_at?: string | null;
          current_stage?: number;
          id?: string;
          started_at?: string;
          status?: "active" | "completed";
          triathlon_id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      triathlon_stage_runs: {
        Row: {
          completed_at: string;
          game_id: string;
          id: string;
          normalized_score: number;
          position: number;
          raw_score: number;
          score_id: string;
          session_id: string;
          triathlon_id: string;
          user_id: string;
        };
        Insert: {
          completed_at?: string;
          game_id: string;
          id?: string;
          normalized_score: number;
          position: number;
          raw_score: number;
          score_id: string;
          session_id: string;
          triathlon_id: string;
          user_id: string;
        };
        Update: {
          completed_at?: string;
          game_id?: string;
          id?: string;
          normalized_score?: number;
          position?: number;
          raw_score?: number;
          score_id?: string;
          session_id?: string;
          triathlon_id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      xp_events: {
        Row: {
          amount: number;
          created_at: string;
          game_id: string | null;
          id: string;
          source_id: string;
          source_type: "game_completion" | "personal_best" | "first_completion";
          user_id: string;
        };
        Insert: {
          amount: number;
          created_at?: string;
          game_id?: string | null;
          id?: string;
          source_id: string;
          source_type: "game_completion" | "personal_best" | "first_completion";
          user_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          game_id?: string | null;
          id?: string;
          source_id?: string;
          source_type?: "game_completion" | "personal_best" | "first_completion";
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      game_stats: {
        Row: {
          comments_count: number | null;
          game_id: string | null;
          likes_count: number | null;
          plays_count: number | null;
          slug: string | null;
          views_count: number | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      admin_get_competition: {
        Args: { p_id: string; p_type: string };
        Returns: Json;
      };
      admin_list_competitions: {
        Args: { p_limit?: number; p_offset?: number; p_type: string };
        Returns: Json;
      };
      admin_list_games: {
        Args: { p_active?: string; p_category?: string; p_limit?: number; p_offset?: number; p_search?: string; p_status?: string };
        Returns: Json;
      };
      admin_save_game: { Args: { p_game_id: string | null; p_payload: Json }; Returns: Json };
      admin_save_mega_battle: { Args: { p_id: string | null; p_payload: Json }; Returns: Json };
      admin_save_triathlon: { Args: { p_id: string | null; p_payload: Json }; Returns: Json };
      authorize_admin_access: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      get_admin_overview: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      get_competition_result: {
        Args: {
          p_competition_type: "triathlon" | "mega_battle";
          p_limit?: number;
          p_offset?: number;
          p_slug: string;
        };
        Returns: Json;
      };
      get_my_reward_entitlements: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      sync_competition_lifecycle: {
        Args: { p_competition_type: "triathlon" | "mega_battle"; p_slug: string };
        Returns: string;
      };
      consume_wallet_rate_limit: {
        Args: { p_action: string; p_user_id: string };
        Returns: boolean;
      };
      finalize_wallet_link: {
        Args: {
          p_challenge_id: string;
          p_network: string;
          p_user_id: string;
          p_wallet_address: string;
        };
        Returns: Json;
      };
      get_global_leaderboard: {
        Args: { p_limit?: number; p_offset?: number; p_period?: string };
        Returns: Json;
      };
      get_legacy_leaderboard: {
        Args: { p_limit?: number; p_offset?: number; p_period?: string };
        Returns: Json;
      };
      get_mega_battle_leaderboard: {
        Args: { p_limit?: number; p_offset?: number; p_slug?: string };
        Returns: Json;
      };
      get_triathlon_leaderboard: {
        Args: { p_limit?: number; p_offset?: number; p_slug?: string };
        Returns: Json;
      };
      get_triathlon_progress: {
        Args: { p_slug?: string };
        Returns: Json;
      };
      join_mega_battle: {
        Args: { p_battle_slug: string; p_team_slug: string; p_wallet_address?: string | null };
        Returns: Json;
      };
      get_player_game_progress: {
        Args: { p_slug: string };
        Returns: Json;
      };
      get_player_progress: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      get_game_social: {
        Args: { p_slug: string };
        Returns: Json;
      };
      mutate_game_social: {
        Args: {
          p_action: string;
          p_body?: string | null;
          p_comment_id?: string | null;
          p_enabled?: boolean | null;
          p_slug: string;
        };
        Returns: Json;
      };
      record_game_event: {
        Args: {
          p_event_id: string;
          p_event_type: string;
          p_session_id?: string | null;
          p_slug: string;
        };
        Returns: Json;
      };
      start_game_session: {
        Args: { p_client_version?: string | null; p_slug: string; p_start_token: string };
        Returns: Json;
      };
      start_triathlon_stage_session: {
        Args: {
          p_client_version?: string | null;
          p_game_slug: string;
          p_start_token: string;
          p_triathlon_slug: string;
        };
        Returns: Json;
      };
      submit_game_score: {
        Args: { p_score: number; p_session_id: string; p_slug: string };
        Returns: Json;
      };
      submit_triathlon_stage_score: {
        Args: {
          p_game_slug: string;
          p_score: number;
          p_session_id: string;
          p_triathlon_slug: string;
        };
        Returns: Json;
      };
      submit_arcade_score: {
        Args: { p_slug: string; p_score: number };
        Returns: Json;
      };
      count_play: {
        Args: { p_slug: string };
        Returns: number;
      };
      react_to_game: {
        Args: { p_slug: string; p_reaction: string; p_on: boolean; p_session_id: string };
        Returns: number;
      };
      get_arcade_top_scores: {
        Args: { p_slug: string; p_limit?: number };
        Returns: Json;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type ProfileUpdate = Pick<Profile, "display_name" | "username">;
export type DbGame = Database["public"]["Tables"]["games"]["Row"];
export type GameStats = Database["public"]["Views"]["game_stats"]["Row"];
export type GameComment = Database["public"]["Tables"]["game_comments"]["Row"];
export type GameFavorite = Database["public"]["Tables"]["game_favorites"]["Row"];
export type RecentlyPlayed = Database["public"]["Tables"]["recently_played"]["Row"];
export type GameSession = Database["public"]["Tables"]["game_sessions"]["Row"];
export type GameScore = Database["public"]["Tables"]["game_scores"]["Row"];
export type PlayerGameStats = Database["public"]["Tables"]["player_game_stats"]["Row"];
export type XpEvent = Database["public"]["Tables"]["xp_events"]["Row"];
