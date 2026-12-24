import type { ShortTest } from "../types";
import { test1 } from "./test-1";

export const SHORT_TESTS: Record<string, ShortTest> = {
  "1": test1,
};

export const SHORT_TEST_LIST = Object.values(SHORT_TESTS);
