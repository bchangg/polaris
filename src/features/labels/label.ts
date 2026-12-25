export type LabelColor =
  | "blue"
  | "green"
  | "orange"
  | "purple"
  | "red"
  | "teal";

export interface Label {
  id: string;
  name: string;
  color: LabelColor;
}
