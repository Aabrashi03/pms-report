import assert from "node:assert/strict";
import test from "node:test";
import { createDefaultPerformanceExpectation, expectationLevel, expectationsForLevel, hasValidJobDescription, mergePerformanceExpectationIntoForm } from "../lib/performance-expectation.ts";

test("performance expectation uses the four attached employee levels",()=>{
  assert.equal(expectationLevel("Director"),"senior-management");
  assert.equal(expectationLevel("Manager"),"managerial");
  assert.equal(expectationLevel("Executive"),"executive");
  assert.equal(expectationLevel("Non-Executive"),"non-executive");
  assert.ok(expectationsForLevel("managerial").some(row=>row.group.startsWith("5.")));
  assert.ok(!expectationsForLevel("executive").some(row=>row.group.startsWith("5.")));
});

test("performance expectation starts with employee then direct superior only",()=>{
  const form=createDefaultPerformanceExpectation();
  assert.equal(form.workflow.stage,"employee_draft");
  assert.equal(form.selectedLevel,"");
  assert.equal(form.jobDescriptionChanged,null);
  assert.equal(form.jobDescription,null);
  assert.deepEqual(Object.keys(form.workflow).sort(),["employeeSubmittedAt","managerCompletedAt","returnReason","returnedAt","stage"].sort());
});

test("saving performance expectation preserves year-end and mid-year form data",()=>{
  const current={sectionA:[{employeeRating:4}],midYearReview:{workflow:{stage:"manager_review"}},privateNote:"unchanged"};
  const merged=mergePerformanceExpectationIntoForm(current,createDefaultPerformanceExpectation());
  assert.deepEqual(merged.sectionA,current.sectionA);
  assert.deepEqual(merged.midYearReview,current.midYearReview);
  assert.equal(merged.privateNote,"unchanged");
});

test("only a supported Job Description attachment satisfies submission",()=>{
  assert.equal(hasValidJobDescription(null),false);
  assert.equal(hasValidJobDescription({name:"job-description.pdf",type:"application/pdf",size:1000,dataUrl:"data:application/pdf;base64,AAAA",uploadedAt:"2026-12-04T00:00:00Z"}),true);
  assert.equal(hasValidJobDescription({name:"job-description.exe",type:"application/octet-stream",size:1000,dataUrl:"data:application/octet-stream;base64,AAAA",uploadedAt:"2026-12-04T00:00:00Z"}),false);
  assert.equal(hasValidJobDescription({name:"job-description.docx",type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",size:3*1024*1024,dataUrl:"data:application/octet-stream;base64,AAAA",uploadedAt:"2026-12-04T00:00:00Z"}),false);
});
