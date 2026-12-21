import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface AddToShortlistData {
  shortlist_insert: Shortlist_Key;
}

export interface AddToShortlistVariables {
  targetProfileId: UUIDString;
}

export interface AdminUpsertMembershipPlanData {
  membershipPlan_upsert: MembershipPlan_Key;
}

export interface AdminUpsertMembershipPlanVariables {
  id: string;
  name: string;
  price: number;
  durationMonths: number;
  description: string;
}

export interface GetMyAccountData {
  user?: {
    uid: string;
    phoneNumber: string;
    role: string;
    accountStatus: string;
    createdAt: TimestampString;
    matrimonyProfile_on_user?: {
      id: UUIDString;
      matrimonyId: string;
      fullName: string;
      isCompleted: boolean;
      isVerified: boolean;
      createdAt: TimestampString;
    } & MatrimonyProfile_Key;
    memberships_on_user: ({
      id: UUIDString;
      startDate: TimestampString;
      endDate: TimestampString;
      status: string;
      plan: {
        id: string;
        name: string;
        price: number;
        durationMonths: number;
      } & MembershipPlan_Key;
    } & Membership_Key)[];
  } & User_Key;
}

export interface GetMyShortlistsData {
  shortlists: ({
    createdAt: TimestampString;
    targetProfile: {
      id: UUIDString;
      matrimonyId: string;
      fullName: string;
      age: number;
      city: string;
      state: string;
      profession: string;
      primaryPhotoUrl?: string | null;
    } & MatrimonyProfile_Key;
  })[];
}

export interface GetProfileByMatrimonyIdData {
  matrimonyProfile?: {
    id: UUIDString;
    matrimonyId: string;
    fullName: string;
    gender: string;
    age: number;
    maritalStatus: string;
    height: string;
    motherTongue: string;
    religion: string;
    caste?: string | null;
    state: string;
    city: string;
    highestQualification: string;
    profession: string;
    annualIncomeRange: string;
    familyType: string;
    familyValues: string;
    bio?: string | null;
    primaryPhotoUrl?: string | null;
    secondaryPhotoUrl?: string | null;
    isVerified: boolean;
    contactSharingConsent: boolean;
    createdAt: TimestampString;
  } & MatrimonyProfile_Key;
}

export interface GetProfileByMatrimonyIdVariables {
  matrimonyId: string;
}

export interface Interest_Key {
  id: UUIDString;
  __typename?: 'Interest_Key';
}

export interface ListFeaturedProfilesData {
  matrimonyProfiles: ({
    id: UUIDString;
    matrimonyId: string;
    fullName: string;
    gender: string;
    age: number;
    height: string;
    maritalStatus: string;
    religion: string;
    state: string;
    city: string;
    highestQualification: string;
    profession: string;
    primaryPhotoUrl?: string | null;
    secondaryPhotoUrl?: string | null;
    isVerified: boolean;
    createdAt: TimestampString;
  } & MatrimonyProfile_Key)[];
}

export interface ListFeaturedProfilesVariables {
  limit?: number | null;
}

export interface ListMembershipPlansData {
  membershipPlans: ({
    id: string;
    name: string;
    price: number;
    durationMonths: number;
    description: string;
  } & MembershipPlan_Key)[];
}

export interface MatrimonyProfile_Key {
  id: UUIDString;
  __typename?: 'MatrimonyProfile_Key';
}

export interface MembershipPlan_Key {
  id: string;
  __typename?: 'MembershipPlan_Key';
}

export interface Membership_Key {
  id: UUIDString;
  __typename?: 'Membership_Key';
}

export interface PartnerPreferences_Key {
  id: UUIDString;
  __typename?: 'PartnerPreferences_Key';
}

export interface RemoveFromShortlistData {
  shortlist_delete?: Shortlist_Key | null;
}

export interface RemoveFromShortlistVariables {
  targetProfileId: UUIDString;
}

export interface SearchProfilesData {
  matrimonyProfiles: ({
    id: UUIDString;
    matrimonyId: string;
    fullName: string;
    gender: string;
    age: number;
    height: string;
    maritalStatus: string;
    religion: string;
    state: string;
    city: string;
    highestQualification: string;
    profession: string;
    primaryPhotoUrl?: string | null;
    secondaryPhotoUrl?: string | null;
    isVerified: boolean;
    createdAt: TimestampString;
  } & MatrimonyProfile_Key)[];
}

export interface SearchProfilesVariables {
  gender?: string | null;
  minAge?: number | null;
  maxAge?: number | null;
  religion?: string | null;
  state?: string | null;
  limit?: number | null;
  offset?: number | null;
}

export interface SendInterestData {
  interest_insert: Interest_Key;
}

export interface SendInterestVariables {
  senderProfileId: UUIDString;
  receiverProfileId: UUIDString;
  message?: string | null;
}

export interface Shortlist_Key {
  userUid: string;
  targetProfileId: UUIDString;
  __typename?: 'Shortlist_Key';
}

export interface UpsertMyUserData {
  user_upsert: User_Key;
}

export interface UpsertMyUserVariables {
  phoneNumber: string;
}

export interface User_Key {
  uid: string;
  __typename?: 'User_Key';
}

interface UpsertMyUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpsertMyUserVariables): MutationRef<UpsertMyUserData, UpsertMyUserVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpsertMyUserVariables): MutationRef<UpsertMyUserData, UpsertMyUserVariables>;
  operationName: string;
}
export const upsertMyUserRef: UpsertMyUserRef;

export function upsertMyUser(vars: UpsertMyUserVariables): MutationPromise<UpsertMyUserData, UpsertMyUserVariables>;
export function upsertMyUser(dc: DataConnect, vars: UpsertMyUserVariables): MutationPromise<UpsertMyUserData, UpsertMyUserVariables>;

interface AddToShortlistRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddToShortlistVariables): MutationRef<AddToShortlistData, AddToShortlistVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddToShortlistVariables): MutationRef<AddToShortlistData, AddToShortlistVariables>;
  operationName: string;
}
export const addToShortlistRef: AddToShortlistRef;

export function addToShortlist(vars: AddToShortlistVariables): MutationPromise<AddToShortlistData, AddToShortlistVariables>;
export function addToShortlist(dc: DataConnect, vars: AddToShortlistVariables): MutationPromise<AddToShortlistData, AddToShortlistVariables>;

interface RemoveFromShortlistRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RemoveFromShortlistVariables): MutationRef<RemoveFromShortlistData, RemoveFromShortlistVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RemoveFromShortlistVariables): MutationRef<RemoveFromShortlistData, RemoveFromShortlistVariables>;
  operationName: string;
}
export const removeFromShortlistRef: RemoveFromShortlistRef;

export function removeFromShortlist(vars: RemoveFromShortlistVariables): MutationPromise<RemoveFromShortlistData, RemoveFromShortlistVariables>;
export function removeFromShortlist(dc: DataConnect, vars: RemoveFromShortlistVariables): MutationPromise<RemoveFromShortlistData, RemoveFromShortlistVariables>;

interface SendInterestRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: SendInterestVariables): MutationRef<SendInterestData, SendInterestVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: SendInterestVariables): MutationRef<SendInterestData, SendInterestVariables>;
  operationName: string;
}
export const sendInterestRef: SendInterestRef;

export function sendInterest(vars: SendInterestVariables): MutationPromise<SendInterestData, SendInterestVariables>;
export function sendInterest(dc: DataConnect, vars: SendInterestVariables): MutationPromise<SendInterestData, SendInterestVariables>;

interface AdminUpsertMembershipPlanRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AdminUpsertMembershipPlanVariables): MutationRef<AdminUpsertMembershipPlanData, AdminUpsertMembershipPlanVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AdminUpsertMembershipPlanVariables): MutationRef<AdminUpsertMembershipPlanData, AdminUpsertMembershipPlanVariables>;
  operationName: string;
}
export const adminUpsertMembershipPlanRef: AdminUpsertMembershipPlanRef;

export function adminUpsertMembershipPlan(vars: AdminUpsertMembershipPlanVariables): MutationPromise<AdminUpsertMembershipPlanData, AdminUpsertMembershipPlanVariables>;
export function adminUpsertMembershipPlan(dc: DataConnect, vars: AdminUpsertMembershipPlanVariables): MutationPromise<AdminUpsertMembershipPlanData, AdminUpsertMembershipPlanVariables>;

interface ListMembershipPlansRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMembershipPlansData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListMembershipPlansData, undefined>;
  operationName: string;
}
export const listMembershipPlansRef: ListMembershipPlansRef;

export function listMembershipPlans(options?: ExecuteQueryOptions): QueryPromise<ListMembershipPlansData, undefined>;
export function listMembershipPlans(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListMembershipPlansData, undefined>;

interface ListFeaturedProfilesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListFeaturedProfilesVariables): QueryRef<ListFeaturedProfilesData, ListFeaturedProfilesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: ListFeaturedProfilesVariables): QueryRef<ListFeaturedProfilesData, ListFeaturedProfilesVariables>;
  operationName: string;
}
export const listFeaturedProfilesRef: ListFeaturedProfilesRef;

export function listFeaturedProfiles(vars?: ListFeaturedProfilesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFeaturedProfilesData, ListFeaturedProfilesVariables>;
export function listFeaturedProfiles(dc: DataConnect, vars?: ListFeaturedProfilesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFeaturedProfilesData, ListFeaturedProfilesVariables>;

interface GetProfileByMatrimonyIdRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetProfileByMatrimonyIdVariables): QueryRef<GetProfileByMatrimonyIdData, GetProfileByMatrimonyIdVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetProfileByMatrimonyIdVariables): QueryRef<GetProfileByMatrimonyIdData, GetProfileByMatrimonyIdVariables>;
  operationName: string;
}
export const getProfileByMatrimonyIdRef: GetProfileByMatrimonyIdRef;

export function getProfileByMatrimonyId(vars: GetProfileByMatrimonyIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetProfileByMatrimonyIdData, GetProfileByMatrimonyIdVariables>;
export function getProfileByMatrimonyId(dc: DataConnect, vars: GetProfileByMatrimonyIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetProfileByMatrimonyIdData, GetProfileByMatrimonyIdVariables>;

interface SearchProfilesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: SearchProfilesVariables): QueryRef<SearchProfilesData, SearchProfilesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: SearchProfilesVariables): QueryRef<SearchProfilesData, SearchProfilesVariables>;
  operationName: string;
}
export const searchProfilesRef: SearchProfilesRef;

export function searchProfiles(vars?: SearchProfilesVariables, options?: ExecuteQueryOptions): QueryPromise<SearchProfilesData, SearchProfilesVariables>;
export function searchProfiles(dc: DataConnect, vars?: SearchProfilesVariables, options?: ExecuteQueryOptions): QueryPromise<SearchProfilesData, SearchProfilesVariables>;

interface GetMyAccountRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetMyAccountData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetMyAccountData, undefined>;
  operationName: string;
}
export const getMyAccountRef: GetMyAccountRef;

export function getMyAccount(options?: ExecuteQueryOptions): QueryPromise<GetMyAccountData, undefined>;
export function getMyAccount(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetMyAccountData, undefined>;

interface GetMyShortlistsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetMyShortlistsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetMyShortlistsData, undefined>;
  operationName: string;
}
export const getMyShortlistsRef: GetMyShortlistsRef;

export function getMyShortlists(options?: ExecuteQueryOptions): QueryPromise<GetMyShortlistsData, undefined>;
export function getMyShortlists(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetMyShortlistsData, undefined>;

