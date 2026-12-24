export type SectionType = "quantitative" | "verbal";

export interface ShortQuestion {
  id: string;
  section: SectionType;
  category: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface ShortTest {
  id: string;
  title: string;
  subtitle: string;
  questions: ShortQuestion[];
}
