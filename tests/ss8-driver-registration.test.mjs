import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(p,"utf8");

test("SS8 registration follows simple account → business → coverage journey",()=>{
 const s=read("app/driver/register/page.tsx");
 for(const term of ["Full Name","Email Address","Phone Number","Vehicle Type","Company Name","Already have an account?","Recovery business details","Coverage & verification","DriverDocuments","/api/driver/apply"])assert.ok(s.includes(term),term);
});

test("SS8 cannot self-approve or overwrite approved profile",()=>{
 const s=read("app/api/driver/apply/route.ts");

 // A driver may only edit an application that is still pending or was rejected.
 // Approved and suspended applications must be stopped with HTTP 409.
 const stateGuard=s.match(/if\(current&&!\[([^\]]+)\]\.includes\(current\.approval_status\)\)return fail\("([^"]+)",(\d+)\)/);
 assert.ok(stateGuard,"existing applications must be checked against an explicit re-application allowlist");
 const allowedStatuses=Array.from(stateGuard[1].matchAll(/"([^"]+)"/g),match=>match[1]).sort();
 assert.deepEqual(allowedStatuses,["pending","rejected"],"approved and suspended states must never be accepted for self-service updates");
 assert.equal(stateGuard[2],"Approved or suspended profiles require admin-assisted updates");
 assert.equal(Number(stateGuard[3]),409,"blocked application states must return Conflict");

 // Both a new profile and an editable existing profile can only be written as pending.
 const existingUpdate=s.match(/\.update\(\{\.\.\.values,approval_status:"([^"]+)"\}\)\.eq\("id",user\.id\)\.eq\("approval_status",current\.approval_status"\)/);
 assert.ok(existingUpdate,"existing profile update must compare-and-set the previously read approval state");
 assert.equal(existingUpdate[1],"pending","self-service updates must never grant approval");
 const newInsert=s.match(/\.insert\(\{\.\.\.values,approval_status:"([^"]+)"\}\)/);
 assert.ok(newInsert,"new driver profile must be inserted with an explicit initial status");
 assert.equal(newInsert[1],"pending","new applications must start pending, never approved");

 // The caller must be signed in with a verified email and cannot convert another role.
 assert.match(s,/!user\.email_confirmed_at/,"verified Auth email is required");
 assert.match(s,/profile&&profile\.role!=="driver"/,"existing non-driver roles must be rejected");
});

test("SS8 keeps private documents and production guard",()=>{
 const d=read("app/api/driver/documents/route.ts"),g=read("src/lib/client-review.ts");
 assert.match(d,/driver-verification-private/);
 assert.match(d,/\["pending","rejected"\]/);
 assert.match(g,/return true/);
});

test("SS8 checks client review before any client-side Auth signup",()=>{
 const s=read("app/driver/register/page.tsx");
 assert.ok(s.indexOf('fetch("/api/client-review-status"')<s.indexOf("supabase.auth.signUp"));
 assert.match(s,/review.clientDemo!==false/);
});
