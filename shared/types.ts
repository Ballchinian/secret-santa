export type Currency = '£' | '$' | '€';

export type Status = 'waiting' | 'drawn' | 'ended';

export type IgnoredReason = 'too_few' | 'no_fit';

export interface Details {
    name: string;
    date: string;
    budget: number | null;
    currency: Currency;
    theme: string;
    location: string;
}

export type Action =
    | { type: 'edit'; details: Details }
    | { type: 'remove'; memberId: string }
    | { type: 'draw' }
    | { type: 'makeOrganiser'; memberId: string }
    | { type: 'reclaim'; memberId: string };

export interface Member {
    id: string;
    name: string;
    isOrganiser: boolean;
}

export interface Proposal {
    id: string;
    proposerName: string | null;
    action: Action;
    yes: number;
    needed: number;
    myVote: boolean | null;
    isMine: boolean;
}

export interface Me extends Member {
    hints: string;
    exclusions: string[];
    exclusionsWillBeIgnored: boolean;
}

export interface MemberView {
    role: 'member';
    code: string;
    status: Status;
    details: Details;
    exclusionsIgnored: IgnoredReason | null;
    members: Member[];
    me: Me;
    yourPerson: { name: string; hints: string } | null;
    proposals: Proposal[];
}

export interface GuestView {
    role: 'guest';
    code: string;
    status: Status;
    name: string;
    date: string;
    people: number;
    reclaimRequested: boolean;
}

export type EventView = MemberView | GuestView;

export interface HubEvent extends Details {
    code: string;
    status: Status;
    people: number;
    voteWaiting: boolean;
}

export type JoinResult = { joined: true } | { joined: false; nameTaken: string };
