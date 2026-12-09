export type Participant = {
    id: number;
    exchange_id: number;
    name: string;
    phone: string;
    is_host: boolean;
    wishlist: string | null;
    token: string;
    assigned_to_id: number | null;
    assigned_to?: Participant | null;
    access_code?: string | null;
    assignment_viewed_at?: string | null;
    created_at: string;
    updated_at: string;
};

export type Exclusion = {
    id: number;
    exchange_id: number;
    participant_one_id: number;
    participant_two_id: number;
    participant_one?: Participant;
    participant_two?: Participant;
};

export type Exchange = {
    id: number;
    user_id: number;
    name: string;
    event_date: string;
    amount: string;
    host_participates: boolean;
    drawn_at: string | null;
    participants_count?: number;
    participants?: Participant[];
    exclusions?: Exclusion[];
};
