# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `rk-matrimony-connector`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*ListMembershipPlans*](#listmembershipplans)
  - [*ListFeaturedProfiles*](#listfeaturedprofiles)
  - [*GetProfileByMatrimonyId*](#getprofilebymatrimonyid)
  - [*SearchProfiles*](#searchprofiles)
  - [*GetMyAccount*](#getmyaccount)
  - [*GetMyShortlists*](#getmyshortlists)
- [**Mutations**](#mutations)
  - [*UpsertMyUser*](#upsertmyuser)
  - [*AddToShortlist*](#addtoshortlist)
  - [*RemoveFromShortlist*](#removefromshortlist)
  - [*SendInterest*](#sendinterest)
  - [*AdminUpsertMembershipPlan*](#adminupsertmembershipplan)

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `rk-matrimony-connector`. You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

You can use this generated SDK by importing from the package `@rkmarriagebureau/dataconnect` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#set-client).

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@rkmarriagebureau/dataconnect';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#instrument-clients).

```typescript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@rkmarriagebureau/dataconnect';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) from your generated SDK.

# Queries

There are two ways to execute a Data Connect Query using the generated Web SDK:
- Using a Query Reference function, which returns a `QueryRef`
  - The `QueryRef` can be used as an argument to `executeQuery()`, which will execute the Query and return a `QueryPromise`
- Using an action shortcut function, which returns a `QueryPromise`
  - Calling the action shortcut function will execute the Query and return a `QueryPromise`

The following is true for both the action shortcut function and the `QueryRef` function:
- The `QueryPromise` returned will resolve to the result of the Query once it has finished executing
- If the Query accepts arguments, both the action shortcut function and the `QueryRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Query
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `rk-matrimony-connector` connector's generated functions to execute each query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-queries).

## ListMembershipPlans
You can execute the `ListMembershipPlans` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listMembershipPlans(options?: ExecuteQueryOptions): QueryPromise<ListMembershipPlansData, undefined>;

interface ListMembershipPlansRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMembershipPlansData, undefined>;
}
export const listMembershipPlansRef: ListMembershipPlansRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listMembershipPlans(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListMembershipPlansData, undefined>;

interface ListMembershipPlansRef {
  ...
  (dc: DataConnect): QueryRef<ListMembershipPlansData, undefined>;
}
export const listMembershipPlansRef: ListMembershipPlansRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listMembershipPlansRef:
```typescript
const name = listMembershipPlansRef.operationName;
console.log(name);
```

### Variables
The `ListMembershipPlans` query has no variables.
### Return Type
Recall that executing the `ListMembershipPlans` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListMembershipPlansData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListMembershipPlansData {
  membershipPlans: ({
    id: string;
    name: string;
    price: number;
    durationMonths: number;
    description: string;
  } & MembershipPlan_Key)[];
}
```
### Using `ListMembershipPlans`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listMembershipPlans } from '@rkmarriagebureau/dataconnect';


// Call the `listMembershipPlans()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listMembershipPlans();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listMembershipPlans(dataConnect);

console.log(data.membershipPlans);

// Or, you can use the `Promise` API.
listMembershipPlans().then((response) => {
  const data = response.data;
  console.log(data.membershipPlans);
});
```

### Using `ListMembershipPlans`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listMembershipPlansRef } from '@rkmarriagebureau/dataconnect';


// Call the `listMembershipPlansRef()` function to get a reference to the query.
const ref = listMembershipPlansRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listMembershipPlansRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.membershipPlans);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.membershipPlans);
});
```

## ListFeaturedProfiles
You can execute the `ListFeaturedProfiles` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listFeaturedProfiles(vars?: ListFeaturedProfilesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFeaturedProfilesData, ListFeaturedProfilesVariables>;

interface ListFeaturedProfilesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListFeaturedProfilesVariables): QueryRef<ListFeaturedProfilesData, ListFeaturedProfilesVariables>;
}
export const listFeaturedProfilesRef: ListFeaturedProfilesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listFeaturedProfiles(dc: DataConnect, vars?: ListFeaturedProfilesVariables, options?: ExecuteQueryOptions): QueryPromise<ListFeaturedProfilesData, ListFeaturedProfilesVariables>;

interface ListFeaturedProfilesRef {
  ...
  (dc: DataConnect, vars?: ListFeaturedProfilesVariables): QueryRef<ListFeaturedProfilesData, ListFeaturedProfilesVariables>;
}
export const listFeaturedProfilesRef: ListFeaturedProfilesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listFeaturedProfilesRef:
```typescript
const name = listFeaturedProfilesRef.operationName;
console.log(name);
```

### Variables
The `ListFeaturedProfiles` query has an optional argument of type `ListFeaturedProfilesVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListFeaturedProfilesVariables {
  limit?: number | null;
}
```
### Return Type
Recall that executing the `ListFeaturedProfiles` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListFeaturedProfilesData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListFeaturedProfiles`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listFeaturedProfiles, ListFeaturedProfilesVariables } from '@rkmarriagebureau/dataconnect';

// The `ListFeaturedProfiles` query has an optional argument of type `ListFeaturedProfilesVariables`:
const listFeaturedProfilesVars: ListFeaturedProfilesVariables = {
  limit: ..., // optional
};

// Call the `listFeaturedProfiles()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listFeaturedProfiles(listFeaturedProfilesVars);
// Variables can be defined inline as well.
const { data } = await listFeaturedProfiles({ limit: ..., });
// Since all variables are optional for this query, you can omit the `ListFeaturedProfilesVariables` argument.
const { data } = await listFeaturedProfiles();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listFeaturedProfiles(dataConnect, listFeaturedProfilesVars);

console.log(data.matrimonyProfiles);

// Or, you can use the `Promise` API.
listFeaturedProfiles(listFeaturedProfilesVars).then((response) => {
  const data = response.data;
  console.log(data.matrimonyProfiles);
});
```

### Using `ListFeaturedProfiles`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listFeaturedProfilesRef, ListFeaturedProfilesVariables } from '@rkmarriagebureau/dataconnect';

// The `ListFeaturedProfiles` query has an optional argument of type `ListFeaturedProfilesVariables`:
const listFeaturedProfilesVars: ListFeaturedProfilesVariables = {
  limit: ..., // optional
};

// Call the `listFeaturedProfilesRef()` function to get a reference to the query.
const ref = listFeaturedProfilesRef(listFeaturedProfilesVars);
// Variables can be defined inline as well.
const ref = listFeaturedProfilesRef({ limit: ..., });
// Since all variables are optional for this query, you can omit the `ListFeaturedProfilesVariables` argument.
const ref = listFeaturedProfilesRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listFeaturedProfilesRef(dataConnect, listFeaturedProfilesVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.matrimonyProfiles);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.matrimonyProfiles);
});
```

## GetProfileByMatrimonyId
You can execute the `GetProfileByMatrimonyId` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getProfileByMatrimonyId(vars: GetProfileByMatrimonyIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetProfileByMatrimonyIdData, GetProfileByMatrimonyIdVariables>;

interface GetProfileByMatrimonyIdRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetProfileByMatrimonyIdVariables): QueryRef<GetProfileByMatrimonyIdData, GetProfileByMatrimonyIdVariables>;
}
export const getProfileByMatrimonyIdRef: GetProfileByMatrimonyIdRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getProfileByMatrimonyId(dc: DataConnect, vars: GetProfileByMatrimonyIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetProfileByMatrimonyIdData, GetProfileByMatrimonyIdVariables>;

interface GetProfileByMatrimonyIdRef {
  ...
  (dc: DataConnect, vars: GetProfileByMatrimonyIdVariables): QueryRef<GetProfileByMatrimonyIdData, GetProfileByMatrimonyIdVariables>;
}
export const getProfileByMatrimonyIdRef: GetProfileByMatrimonyIdRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getProfileByMatrimonyIdRef:
```typescript
const name = getProfileByMatrimonyIdRef.operationName;
console.log(name);
```

### Variables
The `GetProfileByMatrimonyId` query requires an argument of type `GetProfileByMatrimonyIdVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetProfileByMatrimonyIdVariables {
  matrimonyId: string;
}
```
### Return Type
Recall that executing the `GetProfileByMatrimonyId` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetProfileByMatrimonyIdData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `GetProfileByMatrimonyId`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getProfileByMatrimonyId, GetProfileByMatrimonyIdVariables } from '@rkmarriagebureau/dataconnect';

// The `GetProfileByMatrimonyId` query requires an argument of type `GetProfileByMatrimonyIdVariables`:
const getProfileByMatrimonyIdVars: GetProfileByMatrimonyIdVariables = {
  matrimonyId: ..., 
};

// Call the `getProfileByMatrimonyId()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getProfileByMatrimonyId(getProfileByMatrimonyIdVars);
// Variables can be defined inline as well.
const { data } = await getProfileByMatrimonyId({ matrimonyId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getProfileByMatrimonyId(dataConnect, getProfileByMatrimonyIdVars);

console.log(data.matrimonyProfile);

// Or, you can use the `Promise` API.
getProfileByMatrimonyId(getProfileByMatrimonyIdVars).then((response) => {
  const data = response.data;
  console.log(data.matrimonyProfile);
});
```

### Using `GetProfileByMatrimonyId`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getProfileByMatrimonyIdRef, GetProfileByMatrimonyIdVariables } from '@rkmarriagebureau/dataconnect';

// The `GetProfileByMatrimonyId` query requires an argument of type `GetProfileByMatrimonyIdVariables`:
const getProfileByMatrimonyIdVars: GetProfileByMatrimonyIdVariables = {
  matrimonyId: ..., 
};

// Call the `getProfileByMatrimonyIdRef()` function to get a reference to the query.
const ref = getProfileByMatrimonyIdRef(getProfileByMatrimonyIdVars);
// Variables can be defined inline as well.
const ref = getProfileByMatrimonyIdRef({ matrimonyId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getProfileByMatrimonyIdRef(dataConnect, getProfileByMatrimonyIdVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.matrimonyProfile);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.matrimonyProfile);
});
```

## SearchProfiles
You can execute the `SearchProfiles` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
searchProfiles(vars?: SearchProfilesVariables, options?: ExecuteQueryOptions): QueryPromise<SearchProfilesData, SearchProfilesVariables>;

interface SearchProfilesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars?: SearchProfilesVariables): QueryRef<SearchProfilesData, SearchProfilesVariables>;
}
export const searchProfilesRef: SearchProfilesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
searchProfiles(dc: DataConnect, vars?: SearchProfilesVariables, options?: ExecuteQueryOptions): QueryPromise<SearchProfilesData, SearchProfilesVariables>;

interface SearchProfilesRef {
  ...
  (dc: DataConnect, vars?: SearchProfilesVariables): QueryRef<SearchProfilesData, SearchProfilesVariables>;
}
export const searchProfilesRef: SearchProfilesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the searchProfilesRef:
```typescript
const name = searchProfilesRef.operationName;
console.log(name);
```

### Variables
The `SearchProfiles` query has an optional argument of type `SearchProfilesVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface SearchProfilesVariables {
  gender?: string | null;
  minAge?: number | null;
  maxAge?: number | null;
  religion?: string | null;
  state?: string | null;
  limit?: number | null;
  offset?: number | null;
}
```
### Return Type
Recall that executing the `SearchProfiles` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `SearchProfilesData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `SearchProfiles`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, searchProfiles, SearchProfilesVariables } from '@rkmarriagebureau/dataconnect';

// The `SearchProfiles` query has an optional argument of type `SearchProfilesVariables`:
const searchProfilesVars: SearchProfilesVariables = {
  gender: ..., // optional
  minAge: ..., // optional
  maxAge: ..., // optional
  religion: ..., // optional
  state: ..., // optional
  limit: ..., // optional
  offset: ..., // optional
};

// Call the `searchProfiles()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await searchProfiles(searchProfilesVars);
// Variables can be defined inline as well.
const { data } = await searchProfiles({ gender: ..., minAge: ..., maxAge: ..., religion: ..., state: ..., limit: ..., offset: ..., });
// Since all variables are optional for this query, you can omit the `SearchProfilesVariables` argument.
const { data } = await searchProfiles();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await searchProfiles(dataConnect, searchProfilesVars);

console.log(data.matrimonyProfiles);

// Or, you can use the `Promise` API.
searchProfiles(searchProfilesVars).then((response) => {
  const data = response.data;
  console.log(data.matrimonyProfiles);
});
```

### Using `SearchProfiles`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, searchProfilesRef, SearchProfilesVariables } from '@rkmarriagebureau/dataconnect';

// The `SearchProfiles` query has an optional argument of type `SearchProfilesVariables`:
const searchProfilesVars: SearchProfilesVariables = {
  gender: ..., // optional
  minAge: ..., // optional
  maxAge: ..., // optional
  religion: ..., // optional
  state: ..., // optional
  limit: ..., // optional
  offset: ..., // optional
};

// Call the `searchProfilesRef()` function to get a reference to the query.
const ref = searchProfilesRef(searchProfilesVars);
// Variables can be defined inline as well.
const ref = searchProfilesRef({ gender: ..., minAge: ..., maxAge: ..., religion: ..., state: ..., limit: ..., offset: ..., });
// Since all variables are optional for this query, you can omit the `SearchProfilesVariables` argument.
const ref = searchProfilesRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = searchProfilesRef(dataConnect, searchProfilesVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.matrimonyProfiles);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.matrimonyProfiles);
});
```

## GetMyAccount
You can execute the `GetMyAccount` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getMyAccount(options?: ExecuteQueryOptions): QueryPromise<GetMyAccountData, undefined>;

interface GetMyAccountRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetMyAccountData, undefined>;
}
export const getMyAccountRef: GetMyAccountRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getMyAccount(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetMyAccountData, undefined>;

interface GetMyAccountRef {
  ...
  (dc: DataConnect): QueryRef<GetMyAccountData, undefined>;
}
export const getMyAccountRef: GetMyAccountRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getMyAccountRef:
```typescript
const name = getMyAccountRef.operationName;
console.log(name);
```

### Variables
The `GetMyAccount` query has no variables.
### Return Type
Recall that executing the `GetMyAccount` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetMyAccountData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `GetMyAccount`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getMyAccount } from '@rkmarriagebureau/dataconnect';


// Call the `getMyAccount()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getMyAccount();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getMyAccount(dataConnect);

console.log(data.user);

// Or, you can use the `Promise` API.
getMyAccount().then((response) => {
  const data = response.data;
  console.log(data.user);
});
```

### Using `GetMyAccount`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getMyAccountRef } from '@rkmarriagebureau/dataconnect';


// Call the `getMyAccountRef()` function to get a reference to the query.
const ref = getMyAccountRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getMyAccountRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.user);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.user);
});
```

## GetMyShortlists
You can execute the `GetMyShortlists` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getMyShortlists(options?: ExecuteQueryOptions): QueryPromise<GetMyShortlistsData, undefined>;

interface GetMyShortlistsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetMyShortlistsData, undefined>;
}
export const getMyShortlistsRef: GetMyShortlistsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getMyShortlists(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetMyShortlistsData, undefined>;

interface GetMyShortlistsRef {
  ...
  (dc: DataConnect): QueryRef<GetMyShortlistsData, undefined>;
}
export const getMyShortlistsRef: GetMyShortlistsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getMyShortlistsRef:
```typescript
const name = getMyShortlistsRef.operationName;
console.log(name);
```

### Variables
The `GetMyShortlists` query has no variables.
### Return Type
Recall that executing the `GetMyShortlists` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetMyShortlistsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `GetMyShortlists`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getMyShortlists } from '@rkmarriagebureau/dataconnect';


// Call the `getMyShortlists()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getMyShortlists();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getMyShortlists(dataConnect);

console.log(data.shortlists);

// Or, you can use the `Promise` API.
getMyShortlists().then((response) => {
  const data = response.data;
  console.log(data.shortlists);
});
```

### Using `GetMyShortlists`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getMyShortlistsRef } from '@rkmarriagebureau/dataconnect';


// Call the `getMyShortlistsRef()` function to get a reference to the query.
const ref = getMyShortlistsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getMyShortlistsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.shortlists);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.shortlists);
});
```

# Mutations

There are two ways to execute a Data Connect Mutation using the generated Web SDK:
- Using a Mutation Reference function, which returns a `MutationRef`
  - The `MutationRef` can be used as an argument to `executeMutation()`, which will execute the Mutation and return a `MutationPromise`
- Using an action shortcut function, which returns a `MutationPromise`
  - Calling the action shortcut function will execute the Mutation and return a `MutationPromise`

The following is true for both the action shortcut function and the `MutationRef` function:
- The `MutationPromise` returned will resolve to the result of the Mutation once it has finished executing
- If the Mutation accepts arguments, both the action shortcut function and the `MutationRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Mutation
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `rk-matrimony-connector` connector's generated functions to execute each mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-mutations).

## UpsertMyUser
You can execute the `UpsertMyUser` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
upsertMyUser(vars: UpsertMyUserVariables): MutationPromise<UpsertMyUserData, UpsertMyUserVariables>;

interface UpsertMyUserRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpsertMyUserVariables): MutationRef<UpsertMyUserData, UpsertMyUserVariables>;
}
export const upsertMyUserRef: UpsertMyUserRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
upsertMyUser(dc: DataConnect, vars: UpsertMyUserVariables): MutationPromise<UpsertMyUserData, UpsertMyUserVariables>;

interface UpsertMyUserRef {
  ...
  (dc: DataConnect, vars: UpsertMyUserVariables): MutationRef<UpsertMyUserData, UpsertMyUserVariables>;
}
export const upsertMyUserRef: UpsertMyUserRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the upsertMyUserRef:
```typescript
const name = upsertMyUserRef.operationName;
console.log(name);
```

### Variables
The `UpsertMyUser` mutation requires an argument of type `UpsertMyUserVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpsertMyUserVariables {
  phoneNumber: string;
}
```
### Return Type
Recall that executing the `UpsertMyUser` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpsertMyUserData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpsertMyUserData {
  user_upsert: User_Key;
}
```
### Using `UpsertMyUser`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, upsertMyUser, UpsertMyUserVariables } from '@rkmarriagebureau/dataconnect';

// The `UpsertMyUser` mutation requires an argument of type `UpsertMyUserVariables`:
const upsertMyUserVars: UpsertMyUserVariables = {
  phoneNumber: ..., 
};

// Call the `upsertMyUser()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await upsertMyUser(upsertMyUserVars);
// Variables can be defined inline as well.
const { data } = await upsertMyUser({ phoneNumber: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await upsertMyUser(dataConnect, upsertMyUserVars);

console.log(data.user_upsert);

// Or, you can use the `Promise` API.
upsertMyUser(upsertMyUserVars).then((response) => {
  const data = response.data;
  console.log(data.user_upsert);
});
```

### Using `UpsertMyUser`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, upsertMyUserRef, UpsertMyUserVariables } from '@rkmarriagebureau/dataconnect';

// The `UpsertMyUser` mutation requires an argument of type `UpsertMyUserVariables`:
const upsertMyUserVars: UpsertMyUserVariables = {
  phoneNumber: ..., 
};

// Call the `upsertMyUserRef()` function to get a reference to the mutation.
const ref = upsertMyUserRef(upsertMyUserVars);
// Variables can be defined inline as well.
const ref = upsertMyUserRef({ phoneNumber: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = upsertMyUserRef(dataConnect, upsertMyUserVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.user_upsert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.user_upsert);
});
```

## AddToShortlist
You can execute the `AddToShortlist` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addToShortlist(vars: AddToShortlistVariables): MutationPromise<AddToShortlistData, AddToShortlistVariables>;

interface AddToShortlistRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddToShortlistVariables): MutationRef<AddToShortlistData, AddToShortlistVariables>;
}
export const addToShortlistRef: AddToShortlistRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addToShortlist(dc: DataConnect, vars: AddToShortlistVariables): MutationPromise<AddToShortlistData, AddToShortlistVariables>;

interface AddToShortlistRef {
  ...
  (dc: DataConnect, vars: AddToShortlistVariables): MutationRef<AddToShortlistData, AddToShortlistVariables>;
}
export const addToShortlistRef: AddToShortlistRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addToShortlistRef:
```typescript
const name = addToShortlistRef.operationName;
console.log(name);
```

### Variables
The `AddToShortlist` mutation requires an argument of type `AddToShortlistVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface AddToShortlistVariables {
  targetProfileId: UUIDString;
}
```
### Return Type
Recall that executing the `AddToShortlist` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddToShortlistData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddToShortlistData {
  shortlist_insert: Shortlist_Key;
}
```
### Using `AddToShortlist`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addToShortlist, AddToShortlistVariables } from '@rkmarriagebureau/dataconnect';

// The `AddToShortlist` mutation requires an argument of type `AddToShortlistVariables`:
const addToShortlistVars: AddToShortlistVariables = {
  targetProfileId: ..., 
};

// Call the `addToShortlist()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addToShortlist(addToShortlistVars);
// Variables can be defined inline as well.
const { data } = await addToShortlist({ targetProfileId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addToShortlist(dataConnect, addToShortlistVars);

console.log(data.shortlist_insert);

// Or, you can use the `Promise` API.
addToShortlist(addToShortlistVars).then((response) => {
  const data = response.data;
  console.log(data.shortlist_insert);
});
```

### Using `AddToShortlist`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addToShortlistRef, AddToShortlistVariables } from '@rkmarriagebureau/dataconnect';

// The `AddToShortlist` mutation requires an argument of type `AddToShortlistVariables`:
const addToShortlistVars: AddToShortlistVariables = {
  targetProfileId: ..., 
};

// Call the `addToShortlistRef()` function to get a reference to the mutation.
const ref = addToShortlistRef(addToShortlistVars);
// Variables can be defined inline as well.
const ref = addToShortlistRef({ targetProfileId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addToShortlistRef(dataConnect, addToShortlistVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.shortlist_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.shortlist_insert);
});
```

## RemoveFromShortlist
You can execute the `RemoveFromShortlist` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
removeFromShortlist(vars: RemoveFromShortlistVariables): MutationPromise<RemoveFromShortlistData, RemoveFromShortlistVariables>;

interface RemoveFromShortlistRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: RemoveFromShortlistVariables): MutationRef<RemoveFromShortlistData, RemoveFromShortlistVariables>;
}
export const removeFromShortlistRef: RemoveFromShortlistRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
removeFromShortlist(dc: DataConnect, vars: RemoveFromShortlistVariables): MutationPromise<RemoveFromShortlistData, RemoveFromShortlistVariables>;

interface RemoveFromShortlistRef {
  ...
  (dc: DataConnect, vars: RemoveFromShortlistVariables): MutationRef<RemoveFromShortlistData, RemoveFromShortlistVariables>;
}
export const removeFromShortlistRef: RemoveFromShortlistRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the removeFromShortlistRef:
```typescript
const name = removeFromShortlistRef.operationName;
console.log(name);
```

### Variables
The `RemoveFromShortlist` mutation requires an argument of type `RemoveFromShortlistVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface RemoveFromShortlistVariables {
  targetProfileId: UUIDString;
}
```
### Return Type
Recall that executing the `RemoveFromShortlist` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `RemoveFromShortlistData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface RemoveFromShortlistData {
  shortlist_delete?: Shortlist_Key | null;
}
```
### Using `RemoveFromShortlist`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, removeFromShortlist, RemoveFromShortlistVariables } from '@rkmarriagebureau/dataconnect';

// The `RemoveFromShortlist` mutation requires an argument of type `RemoveFromShortlistVariables`:
const removeFromShortlistVars: RemoveFromShortlistVariables = {
  targetProfileId: ..., 
};

// Call the `removeFromShortlist()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await removeFromShortlist(removeFromShortlistVars);
// Variables can be defined inline as well.
const { data } = await removeFromShortlist({ targetProfileId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await removeFromShortlist(dataConnect, removeFromShortlistVars);

console.log(data.shortlist_delete);

// Or, you can use the `Promise` API.
removeFromShortlist(removeFromShortlistVars).then((response) => {
  const data = response.data;
  console.log(data.shortlist_delete);
});
```

### Using `RemoveFromShortlist`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, removeFromShortlistRef, RemoveFromShortlistVariables } from '@rkmarriagebureau/dataconnect';

// The `RemoveFromShortlist` mutation requires an argument of type `RemoveFromShortlistVariables`:
const removeFromShortlistVars: RemoveFromShortlistVariables = {
  targetProfileId: ..., 
};

// Call the `removeFromShortlistRef()` function to get a reference to the mutation.
const ref = removeFromShortlistRef(removeFromShortlistVars);
// Variables can be defined inline as well.
const ref = removeFromShortlistRef({ targetProfileId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = removeFromShortlistRef(dataConnect, removeFromShortlistVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.shortlist_delete);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.shortlist_delete);
});
```

## SendInterest
You can execute the `SendInterest` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
sendInterest(vars: SendInterestVariables): MutationPromise<SendInterestData, SendInterestVariables>;

interface SendInterestRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: SendInterestVariables): MutationRef<SendInterestData, SendInterestVariables>;
}
export const sendInterestRef: SendInterestRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
sendInterest(dc: DataConnect, vars: SendInterestVariables): MutationPromise<SendInterestData, SendInterestVariables>;

interface SendInterestRef {
  ...
  (dc: DataConnect, vars: SendInterestVariables): MutationRef<SendInterestData, SendInterestVariables>;
}
export const sendInterestRef: SendInterestRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the sendInterestRef:
```typescript
const name = sendInterestRef.operationName;
console.log(name);
```

### Variables
The `SendInterest` mutation requires an argument of type `SendInterestVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface SendInterestVariables {
  senderProfileId: UUIDString;
  receiverProfileId: UUIDString;
  message?: string | null;
}
```
### Return Type
Recall that executing the `SendInterest` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `SendInterestData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface SendInterestData {
  interest_insert: Interest_Key;
}
```
### Using `SendInterest`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, sendInterest, SendInterestVariables } from '@rkmarriagebureau/dataconnect';

// The `SendInterest` mutation requires an argument of type `SendInterestVariables`:
const sendInterestVars: SendInterestVariables = {
  senderProfileId: ..., 
  receiverProfileId: ..., 
  message: ..., // optional
};

// Call the `sendInterest()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await sendInterest(sendInterestVars);
// Variables can be defined inline as well.
const { data } = await sendInterest({ senderProfileId: ..., receiverProfileId: ..., message: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await sendInterest(dataConnect, sendInterestVars);

console.log(data.interest_insert);

// Or, you can use the `Promise` API.
sendInterest(sendInterestVars).then((response) => {
  const data = response.data;
  console.log(data.interest_insert);
});
```

### Using `SendInterest`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, sendInterestRef, SendInterestVariables } from '@rkmarriagebureau/dataconnect';

// The `SendInterest` mutation requires an argument of type `SendInterestVariables`:
const sendInterestVars: SendInterestVariables = {
  senderProfileId: ..., 
  receiverProfileId: ..., 
  message: ..., // optional
};

// Call the `sendInterestRef()` function to get a reference to the mutation.
const ref = sendInterestRef(sendInterestVars);
// Variables can be defined inline as well.
const ref = sendInterestRef({ senderProfileId: ..., receiverProfileId: ..., message: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = sendInterestRef(dataConnect, sendInterestVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.interest_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.interest_insert);
});
```

## AdminUpsertMembershipPlan
You can execute the `AdminUpsertMembershipPlan` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
adminUpsertMembershipPlan(vars: AdminUpsertMembershipPlanVariables): MutationPromise<AdminUpsertMembershipPlanData, AdminUpsertMembershipPlanVariables>;

interface AdminUpsertMembershipPlanRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AdminUpsertMembershipPlanVariables): MutationRef<AdminUpsertMembershipPlanData, AdminUpsertMembershipPlanVariables>;
}
export const adminUpsertMembershipPlanRef: AdminUpsertMembershipPlanRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
adminUpsertMembershipPlan(dc: DataConnect, vars: AdminUpsertMembershipPlanVariables): MutationPromise<AdminUpsertMembershipPlanData, AdminUpsertMembershipPlanVariables>;

interface AdminUpsertMembershipPlanRef {
  ...
  (dc: DataConnect, vars: AdminUpsertMembershipPlanVariables): MutationRef<AdminUpsertMembershipPlanData, AdminUpsertMembershipPlanVariables>;
}
export const adminUpsertMembershipPlanRef: AdminUpsertMembershipPlanRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the adminUpsertMembershipPlanRef:
```typescript
const name = adminUpsertMembershipPlanRef.operationName;
console.log(name);
```

### Variables
The `AdminUpsertMembershipPlan` mutation requires an argument of type `AdminUpsertMembershipPlanVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface AdminUpsertMembershipPlanVariables {
  id: string;
  name: string;
  price: number;
  durationMonths: number;
  description: string;
}
```
### Return Type
Recall that executing the `AdminUpsertMembershipPlan` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AdminUpsertMembershipPlanData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AdminUpsertMembershipPlanData {
  membershipPlan_upsert: MembershipPlan_Key;
}
```
### Using `AdminUpsertMembershipPlan`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, adminUpsertMembershipPlan, AdminUpsertMembershipPlanVariables } from '@rkmarriagebureau/dataconnect';

// The `AdminUpsertMembershipPlan` mutation requires an argument of type `AdminUpsertMembershipPlanVariables`:
const adminUpsertMembershipPlanVars: AdminUpsertMembershipPlanVariables = {
  id: ..., 
  name: ..., 
  price: ..., 
  durationMonths: ..., 
  description: ..., 
};

// Call the `adminUpsertMembershipPlan()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await adminUpsertMembershipPlan(adminUpsertMembershipPlanVars);
// Variables can be defined inline as well.
const { data } = await adminUpsertMembershipPlan({ id: ..., name: ..., price: ..., durationMonths: ..., description: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await adminUpsertMembershipPlan(dataConnect, adminUpsertMembershipPlanVars);

console.log(data.membershipPlan_upsert);

// Or, you can use the `Promise` API.
adminUpsertMembershipPlan(adminUpsertMembershipPlanVars).then((response) => {
  const data = response.data;
  console.log(data.membershipPlan_upsert);
});
```

### Using `AdminUpsertMembershipPlan`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, adminUpsertMembershipPlanRef, AdminUpsertMembershipPlanVariables } from '@rkmarriagebureau/dataconnect';

// The `AdminUpsertMembershipPlan` mutation requires an argument of type `AdminUpsertMembershipPlanVariables`:
const adminUpsertMembershipPlanVars: AdminUpsertMembershipPlanVariables = {
  id: ..., 
  name: ..., 
  price: ..., 
  durationMonths: ..., 
  description: ..., 
};

// Call the `adminUpsertMembershipPlanRef()` function to get a reference to the mutation.
const ref = adminUpsertMembershipPlanRef(adminUpsertMembershipPlanVars);
// Variables can be defined inline as well.
const ref = adminUpsertMembershipPlanRef({ id: ..., name: ..., price: ..., durationMonths: ..., description: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = adminUpsertMembershipPlanRef(dataConnect, adminUpsertMembershipPlanVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.membershipPlan_upsert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.membershipPlan_upsert);
});
```

