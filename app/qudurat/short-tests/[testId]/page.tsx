import { notFound } from "next/navigation";
import { SHORT_TESTS } from "../data";
import { ShortTestRunner } from "./ShortTestRunner";

export default async function ShortTestPage({
  params,
}: {
  params: Promise<{ testId: string }>;
}) {
  const { testId } = await params;
  const test = SHORT_TESTS[testId];

  if (!test) {
    notFound();
  }

  return <ShortTestRunner test={test} />;
}
