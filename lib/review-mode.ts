export type ReviewMode="performance-expectation"|"mid-year"|"year-end";

export function reviewModeFromSearch(search:string):ReviewMode{
  const requested=new URLSearchParams(search).get("review");
  return requested==="performance-expectation"||requested==="mid-year"?requested:"year-end";
}
