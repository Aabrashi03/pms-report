import assert from "node:assert/strict";
import test from "node:test";
import { createDefaultMidYearReview, mergeMidYearReviewIntoForm, midYearBehaviors, midYearCompetencies, restrictMidYearChanges } from "../lib/mid-year-review.ts";

test("mid-year review is discussion-based and starts without ratings", () => {
  const review=createDefaultMidYearReview();
  assert.equal(review.competencyDiscussions.length,midYearCompetencies.length);
  assert.equal(review.behavioralDiscussions.length,midYearBehaviors.length);
  assert.equal("rating" in review,false);
  assert.equal(review.workflow.stage,"employee_draft");
});

test("employee cannot overwrite the manager acknowledgement", () => {
  const current=createDefaultMidYearReview();
  current.acknowledgement.managerConfirmed=true;
  current.acknowledgement.managerDate="2026-07-10";
  const incoming=createDefaultMidYearReview();
  incoming.acknowledgement.managerConfirmed=false;
  incoming.acknowledgement.managerDate="";
  incoming.particulars.reviewPeriod="January to June 2026";
  const saved=restrictMidYearChanges(current,incoming,"employee");
  assert.equal(saved.particulars.reviewPeriod,"January to June 2026");
  assert.equal(saved.acknowledgement.managerConfirmed,true);
  assert.equal(saved.acknowledgement.managerDate,"2026-07-10");
});

test("manager cannot overwrite the employee acknowledgement", () => {
  const current=createDefaultMidYearReview();
  current.acknowledgement.employeeConfirmed=true;
  current.acknowledgement.employeeDate="2026-07-09";
  const incoming=createDefaultMidYearReview();
  const saved=restrictMidYearChanges(current,incoming,"manager");
  assert.equal(saved.acknowledgement.employeeConfirmed,true);
  assert.equal(saved.acknowledgement.employeeDate,"2026-07-09");
});

test("saving mid-year data preserves every existing year-end field", () => {
  const yearEnd={particulars:{pdrDate:"2026-12-01"},sectionA:[{employee:"4",manager:"5"}],workflow:{returnReason:""}};
  const review=createDefaultMidYearReview();
  review.particulars.reviewPeriod="January to June 2026";
  const merged=mergeMidYearReviewIntoForm(yearEnd,review);
  assert.deepEqual(merged.particulars,yearEnd.particulars);
  assert.deepEqual(merged.sectionA,yearEnd.sectionA);
  assert.deepEqual(merged.workflow,yearEnd.workflow);
  assert.equal((merged.midYearReview as typeof review).particulars.reviewPeriod,"January to June 2026");
});

test("employee edits cannot bypass the independent mid-year approval stage", () => {
  const current=createDefaultMidYearReview();
  current.workflow.stage="manager_review";
  const incoming=createDefaultMidYearReview();
  incoming.workflow.stage="completed";
  const saved=restrictMidYearChanges(current,incoming,"employee");
  assert.equal(saved.workflow.stage,"manager_review");
});
