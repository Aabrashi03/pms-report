import assert from "node:assert/strict";
import test from "node:test";
import { reviewModeFromSearch } from "../lib/review-mode.ts";

test("administrator review selector opens the requested Mid-Year view",()=>{
  assert.equal(reviewModeFromSearch("?review=mid-year"),"mid-year");
});

test("administrator review selector opens the Performance Expectation view",()=>{
  assert.equal(reviewModeFromSearch("?review=performance-expectation"),"performance-expectation");
});

test("administrator review selector keeps Year-End as the safe default",()=>{
  assert.equal(reviewModeFromSearch(""),"year-end");
  assert.equal(reviewModeFromSearch("?review=unknown"),"year-end");
});
