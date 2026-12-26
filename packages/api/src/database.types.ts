export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      blocks: {
        Row: {
          blocked_id: string;
          blocker_id: string;
          created_at: string;
        };
        ComputedFields: never;
        Insert: {
          blocked_id: string;
          blocker_id: string;
          created_at?: string;
        };
        Update: {
          blocked_id?: string;
          blocker_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'blocks_blocked_id_fkey';
            columns: ['blocked_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'blocks_blocker_id_fkey';
            columns: ['blocker_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      devices: {
        Row: {
          created_at: string;
          token: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          token: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          token?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'devices_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      event_links: {
        Row: {
          created_at: string;
          event_id: string;
          id: string;
          revoked_at: string | null;
          token_hash: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          event_id: string;
          id?: string;
          revoked_at?: string | null;
          token_hash: string;
        };
        Update: {
          created_at?: string;
          event_id?: string;
          id?: string;
          revoked_at?: string | null;
          token_hash?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'event_links_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: false;
            referencedRelation: 'events';
            referencedColumns: ['id'];
          },
        ];
      };
      event_private: {
        Row: {
          address: string;
          event_id: string;
        };
        ComputedFields: never;
        Insert: {
          address: string;
          event_id: string;
        };
        Update: {
          address?: string;
          event_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'event_private_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: true;
            referencedRelation: 'events';
            referencedColumns: ['id'];
          },
        ];
      };
      events: {
        Row: {
          address_approval: boolean;
          area: string;
          capacity: number | null;
          created_at: string;
          description: string;
          host_id: string;
          id: string;
          reminded_at: string | null;
          starts_at: string | null;
          status: string;
          time_zone: string;
          title: string;
          visibility: string;
        };
        ComputedFields: never;
        Insert: {
          address_approval?: boolean;
          area: string;
          capacity?: number | null;
          created_at?: string;
          description?: string;
          host_id: string;
          id?: string;
          reminded_at?: string | null;
          starts_at?: string | null;
          status?: string;
          time_zone: string;
          title: string;
          visibility?: string;
        };
        Update: {
          address_approval?: boolean;
          area?: string;
          capacity?: number | null;
          created_at?: string;
          description?: string;
          host_id?: string;
          id?: string;
          reminded_at?: string | null;
          starts_at?: string | null;
          status?: string;
          time_zone?: string;
          title?: string;
          visibility?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'events_host_id_fkey';
            columns: ['host_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      friendships: {
        Row: {
          accepted_at: string | null;
          addressee_id: string;
          created_at: string;
          requester_id: string;
        };
        ComputedFields: never;
        Insert: {
          accepted_at?: string | null;
          addressee_id: string;
          created_at?: string;
          requester_id: string;
        };
        Update: {
          accepted_at?: string | null;
          addressee_id?: string;
          created_at?: string;
          requester_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'friendships_addressee_id_fkey';
            columns: ['addressee_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'friendships_requester_id_fkey';
            columns: ['requester_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      guests: {
        Row: {
          created_at: string;
          edit_token_hash: string;
          email: string | null;
          event_id: string;
          id: string;
          mail_id: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          edit_token_hash: string;
          email?: string | null;
          event_id: string;
          id?: string;
          mail_id?: string;
          name: string;
        };
        Update: {
          created_at?: string;
          edit_token_hash?: string;
          email?: string | null;
          event_id?: string;
          id?: string;
          mail_id?: string;
          name?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'guests_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: false;
            referencedRelation: 'events';
            referencedColumns: ['id'];
          },
        ];
      };
      messages: {
        Row: {
          body: string;
          created_at: string;
          event_id: string;
          id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          body: string;
          created_at?: string;
          event_id: string;
          id?: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          event_id?: string;
          id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'messages_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: false;
            referencedRelation: 'events';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'messages_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      notifications: {
        Row: {
          attempts: number;
          created_at: string;
          data: NonNullable<Json>;
          done_at: string | null;
          event_id: string | null;
          guest_id: string | null;
          id: string;
          next_attempt_at: string;
          read_at: string | null;
          type: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          attempts?: number;
          created_at?: string;
          data?: NonNullable<Json>;
          done_at?: string | null;
          event_id?: string | null;
          guest_id?: string | null;
          id?: string;
          next_attempt_at?: string;
          read_at?: string | null;
          type: string;
          user_id?: string | null;
        };
        Update: {
          attempts?: number;
          created_at?: string;
          data?: NonNullable<Json>;
          done_at?: string | null;
          event_id?: string | null;
          guest_id?: string | null;
          id?: string;
          next_attempt_at?: string;
          read_at?: string | null;
          type?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'notifications_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: false;
            referencedRelation: 'events';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notifications_guest_id_fkey';
            columns: ['guest_id'];
            isOneToOne: false;
            referencedRelation: 'guests';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notifications_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      poll_options: {
        Row: {
          event_id: string;
          id: string;
          starts_at: string;
        };
        ComputedFields: never;
        Insert: {
          event_id: string;
          id?: string;
          starts_at: string;
        };
        Update: {
          event_id?: string;
          id?: string;
          starts_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'poll_options_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: false;
            referencedRelation: 'polls';
            referencedColumns: ['event_id'];
          },
        ];
      };
      poll_votes: {
        Row: {
          event_id: string;
          guest_id: string | null;
          option_id: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          event_id: string;
          guest_id?: string | null;
          option_id: string;
          user_id?: string | null;
        };
        Update: {
          event_id?: string;
          guest_id?: string | null;
          option_id?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'poll_votes_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: false;
            referencedRelation: 'events';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'poll_votes_guest_id_fkey';
            columns: ['guest_id'];
            isOneToOne: false;
            referencedRelation: 'guests';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'poll_votes_option_id_fkey';
            columns: ['option_id'];
            isOneToOne: false;
            referencedRelation: 'poll_options';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'poll_votes_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      polls: {
        Row: {
          closed_at: string | null;
          closes_at: string;
          event_id: string;
        };
        ComputedFields: never;
        Insert: {
          closed_at?: string | null;
          closes_at: string;
          event_id: string;
        };
        Update: {
          closed_at?: string | null;
          closes_at?: string;
          event_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'polls_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: true;
            referencedRelation: 'events';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string;
          email_updates: boolean;
          id: string;
          is_adult: boolean;
          mail_id: string;
          suspended_at: string | null;
          username: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_name: string;
          email_updates?: boolean;
          id: string;
          is_adult: boolean;
          mail_id?: string;
          suspended_at?: string | null;
          username: string;
        };
        Update: {
          created_at?: string;
          display_name?: string;
          email_updates?: boolean;
          id?: string;
          is_adult?: boolean;
          mail_id?: string;
          suspended_at?: string | null;
          username?: string;
        };
        Relationships: [];
      };
      reports: {
        Row: {
          created_at: string;
          id: string;
          note: string;
          reason: string;
          reporter_id: string | null;
          resolution: string | null;
          resolved_at: string | null;
          snapshot: NonNullable<Json>;
          target_id: string;
          target_type: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          note?: string;
          reason: string;
          reporter_id?: string | null;
          resolution?: string | null;
          resolved_at?: string | null;
          snapshot: NonNullable<Json>;
          target_id: string;
          target_type: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          note?: string;
          reason?: string;
          reporter_id?: string | null;
          resolution?: string | null;
          resolved_at?: string | null;
          snapshot?: NonNullable<Json>;
          target_id?: string;
          target_type?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'reports_reporter_id_fkey';
            columns: ['reporter_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      rsvps: {
        Row: {
          address_approved: boolean;
          created_at: string;
          event_id: string;
          guest_id: string | null;
          id: string;
          queue: number | null;
          status: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          address_approved?: boolean;
          created_at?: string;
          event_id: string;
          guest_id?: string | null;
          id?: string;
          queue?: number | null;
          status: string;
          user_id?: string | null;
        };
        Update: {
          address_approved?: boolean;
          created_at?: string;
          event_id?: string;
          guest_id?: string | null;
          id?: string;
          queue?: number | null;
          status?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'rsvps_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: false;
            referencedRelation: 'events';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'rsvps_guest_id_fkey';
            columns: ['guest_id'];
            isOneToOne: true;
            referencedRelation: 'guests';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'rsvps_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      accept_friend_request: { Args: { p_user: string }; Returns: undefined };
      block_user: { Args: { p_user: string }; Returns: undefined };
      can_join_channel: { Args: { p_topic: string }; Returns: boolean };
      cancel_event: { Args: { p_event: string }; Returns: undefined };
      claim_deliveries: { Args: Record<PropertyKey, never>; Returns: Json };
      claim_guest: { Args: { p_edit_token: string }; Returns: boolean };
      create_event: {
        Args: {
          p_address: string;
          p_address_approval: boolean;
          p_area: string;
          p_capacity: number;
          p_closes_at?: string;
          p_description: string;
          p_options?: string[];
          p_starts_at: string;
          p_time_zone: string;
          p_title: string;
          p_visibility: string;
        };
        Returns: string;
      };
      create_event_link: { Args: { p_event: string; p_revoke_old: boolean }; Returns: string };
      delete_account: { Args: Record<PropertyKey, never>; Returns: undefined };
      delete_message: { Args: { p_message: string }; Returns: undefined };
      finalize_poll: { Args: { p_event: string; p_option: string }; Returns: undefined };
      finish_deliveries: {
        Args: { p_dead_tokens?: string[]; p_ids: string[] };
        Returns: undefined;
      };
      get_event: { Args: { p_event: string }; Returns: Json };
      get_invite: { Args: { p_token: string }; Returns: Json };
      guest_get_invite: { Args: { p_edit_token?: string; p_token: string }; Returns: Json };
      guest_report: {
        Args: { p_ip_hash: string; p_note: string; p_reason: string; p_token: string };
        Returns: undefined;
      };
      guest_respond: {
        Args: {
          p_edit_token?: string;
          p_email?: string;
          p_ip_hash: string;
          p_name: string;
          p_status: string;
          p_token: string;
        };
        Returns: Json;
      };
      guest_vote: {
        Args: {
          p_edit_token?: string;
          p_email?: string;
          p_ip_hash: string;
          p_name: string;
          p_options: string[];
          p_token: string;
        };
        Returns: Json;
      };
      list_blocks: { Args: Record<PropertyKey, never>; Returns: Json };
      list_friends: { Args: Record<PropertyKey, never>; Returns: Json };
      list_messages: { Args: { p_before?: string; p_event: string }; Returns: Json };
      mark_notifications_read: { Args: Record<PropertyKey, never>; Returns: undefined };
      my_events: { Args: Record<PropertyKey, never>; Returns: Json };
      my_notifications: { Args: Record<PropertyKey, never>; Returns: Json };
      register_device: { Args: { p_token: string }; Returns: undefined };
      remove_friend: { Args: { p_user: string }; Returns: undefined };
      remove_participant: { Args: { p_rsvp: string }; Returns: undefined };
      report: {
        Args: { p_note?: string; p_reason: string; p_target: string; p_type: string };
        Returns: undefined;
      };
      respond: { Args: { p_event?: string; p_status: string; p_token?: string }; Returns: Json };
      send_friend_request: { Args: { p_username: string }; Returns: undefined };
      send_message: { Args: { p_body: string; p_event: string }; Returns: Json };
      set_address_approval: { Args: { p_approved: boolean; p_rsvp: string }; Returns: undefined };
      stop_emails: { Args: { p_mail_id: string }; Returns: undefined };
      unblock_user: { Args: { p_user: string }; Returns: undefined };
      unread_count: { Args: Record<PropertyKey, never>; Returns: number };
      unregister_device: { Args: { p_token: string }; Returns: undefined };
      update_event: {
        Args: {
          p_address: string;
          p_address_approval: boolean;
          p_area: string;
          p_capacity: number;
          p_description: string;
          p_event: string;
          p_starts_at: string;
          p_time_zone: string;
          p_title: string;
          p_visibility: string;
        };
        Returns: undefined;
      };
      vote: { Args: { p_event?: string; p_options: string[]; p_token?: string }; Returns: Json };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
