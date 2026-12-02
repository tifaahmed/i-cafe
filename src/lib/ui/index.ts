// Each area keeps its own defaults file; this file merges them. Add a file here when a new area gets texts.
import { accountTexts } from "./account";
import { shopTexts } from "./shop";
export const all: Record<string, string> = { ...accountTexts, ...shopTexts };
