const { queryRef, executeQuery, validateArgsWithOptions, mutationRef, executeMutation, validateArgs } = require('firebase/data-connect');

const connectorConfig = {
  connector: 'rk-matrimony-connector',
  service: 'rkmarriagebureau-dc',
  location: 'asia-south1'
};
exports.connectorConfig = connectorConfig;

const upsertMyUserRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpsertMyUser', inputVars);
}
upsertMyUserRef.operationName = 'UpsertMyUser';
exports.upsertMyUserRef = upsertMyUserRef;

exports.upsertMyUser = function upsertMyUser(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(upsertMyUserRef(dcInstance, inputVars));
}
;

const addToShortlistRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddToShortlist', inputVars);
}
addToShortlistRef.operationName = 'AddToShortlist';
exports.addToShortlistRef = addToShortlistRef;

exports.addToShortlist = function addToShortlist(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(addToShortlistRef(dcInstance, inputVars));
}
;

const removeFromShortlistRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RemoveFromShortlist', inputVars);
}
removeFromShortlistRef.operationName = 'RemoveFromShortlist';
exports.removeFromShortlistRef = removeFromShortlistRef;

exports.removeFromShortlist = function removeFromShortlist(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(removeFromShortlistRef(dcInstance, inputVars));
}
;

const sendInterestRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'SendInterest', inputVars);
}
sendInterestRef.operationName = 'SendInterest';
exports.sendInterestRef = sendInterestRef;

exports.sendInterest = function sendInterest(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(sendInterestRef(dcInstance, inputVars));
}
;

const adminUpsertMembershipPlanRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AdminUpsertMembershipPlan', inputVars);
}
adminUpsertMembershipPlanRef.operationName = 'AdminUpsertMembershipPlan';
exports.adminUpsertMembershipPlanRef = adminUpsertMembershipPlanRef;

exports.adminUpsertMembershipPlan = function adminUpsertMembershipPlan(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(adminUpsertMembershipPlanRef(dcInstance, inputVars));
}
;

const listMembershipPlansRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListMembershipPlans');
}
listMembershipPlansRef.operationName = 'ListMembershipPlans';
exports.listMembershipPlansRef = listMembershipPlansRef;

exports.listMembershipPlans = function listMembershipPlans(dcOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(listMembershipPlansRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listFeaturedProfilesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListFeaturedProfiles', inputVars);
}
listFeaturedProfilesRef.operationName = 'ListFeaturedProfiles';
exports.listFeaturedProfilesRef = listFeaturedProfilesRef;

exports.listFeaturedProfiles = function listFeaturedProfiles(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(listFeaturedProfilesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getProfileByMatrimonyIdRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetProfileByMatrimonyId', inputVars);
}
getProfileByMatrimonyIdRef.operationName = 'GetProfileByMatrimonyId';
exports.getProfileByMatrimonyIdRef = getProfileByMatrimonyIdRef;

exports.getProfileByMatrimonyId = function getProfileByMatrimonyId(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getProfileByMatrimonyIdRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const searchProfilesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'SearchProfiles', inputVars);
}
searchProfilesRef.operationName = 'SearchProfiles';
exports.searchProfilesRef = searchProfilesRef;

exports.searchProfiles = function searchProfiles(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(searchProfilesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getMyAccountRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetMyAccount');
}
getMyAccountRef.operationName = 'GetMyAccount';
exports.getMyAccountRef = getMyAccountRef;

exports.getMyAccount = function getMyAccount(dcOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getMyAccountRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getMyShortlistsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetMyShortlists');
}
getMyShortlistsRef.operationName = 'GetMyShortlists';
exports.getMyShortlistsRef = getMyShortlistsRef;

exports.getMyShortlists = function getMyShortlists(dcOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getMyShortlistsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;
