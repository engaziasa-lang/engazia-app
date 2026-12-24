import type { ShortTest } from "../types";
import { test1 } from "./test-1";
// import { test2 } from "./test-2";
// import { test3 } from "./test-3";

export const SHORT_TESTS: Record<string, ShortTest> = {
  "1": test1,
  // "2": test2,
  // "3": test3,
};

export const SHORT_TEST_LIST = Object.values(SHORT_TESTS);
