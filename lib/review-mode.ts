export type ReviewMode="mid-year"|"year-end";

export function reviewModeFromSearch(search:string):ReviewMode{
  return new URLSearchParams(search).get("review")==="mid-year"?"mid-year":"year-end";
}
