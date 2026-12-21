# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.





## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { upsertMyUser, addToShortlist, removeFromShortlist, sendInterest, adminUpsertMembershipPlan, listMembershipPlans, listFeaturedProfiles, getProfileByMatrimonyId, searchProfiles, getMyAccount } from '@rkmarriagebureau/dataconnect';


// Operation UpsertMyUser:  For variables, look at type UpsertMyUserVars in ../index.d.ts
const { data } = await UpsertMyUser(dataConnect, upsertMyUserVars);

// Operation AddToShortlist:  For variables, look at type AddToShortlistVars in ../index.d.ts
const { data } = await AddToShortlist(dataConnect, addToShortlistVars);

// Operation RemoveFromShortlist:  For variables, look at type RemoveFromShortlistVars in ../index.d.ts
const { data } = await RemoveFromShortlist(dataConnect, removeFromShortlistVars);

// Operation SendInterest:  For variables, look at type SendInterestVars in ../index.d.ts
const { data } = await SendInterest(dataConnect, sendInterestVars);

// Operation AdminUpsertMembershipPlan:  For variables, look at type AdminUpsertMembershipPlanVars in ../index.d.ts
const { data } = await AdminUpsertMembershipPlan(dataConnect, adminUpsertMembershipPlanVars);

// Operation ListMembershipPlans: 
const { data } = await ListMembershipPlans(dataConnect);

// Operation ListFeaturedProfiles:  For variables, look at type ListFeaturedProfilesVars in ../index.d.ts
const { data } = await ListFeaturedProfiles(dataConnect, listFeaturedProfilesVars);

// Operation GetProfileByMatrimonyId:  For variables, look at type GetProfileByMatrimonyIdVars in ../index.d.ts
const { data } = await GetProfileByMatrimonyId(dataConnect, getProfileByMatrimonyIdVars);

// Operation SearchProfiles:  For variables, look at type SearchProfilesVars in ../index.d.ts
const { data } = await SearchProfiles(dataConnect, searchProfilesVars);

// Operation GetMyAccount: 
const { data } = await GetMyAccount(dataConnect);


```