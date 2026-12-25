export interface Project {
  id: string;
  name: string;
  /** The prefix of the project's ticket numbers, such as `PDA` in `PDA-12`. */
  key: string;
}
