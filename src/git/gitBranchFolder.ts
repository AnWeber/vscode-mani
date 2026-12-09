import { ManiProject } from "../mani";
import { GitBranch } from "./gitBranch";

/**
 * A virtual folder grouping branches by the `/` separated prefix of their name,
 * e.g. `features/feature-a` and `features/feature-b` live in folder `features`.
 */
export class GitBranchFolder {
  public readonly children: Array<GitBranchFolder | GitBranch> = [];

  public constructor(
    /** name of this folder segment, e.g. `features` */
    public readonly name: string,
    /** full path of this folder, e.g. `features/team` */
    public readonly path: string
  ) {}

  /** all unique projects of all branches contained in this folder (recursive) */
  public get projects(): Array<ManiProject> {
    const projects = new Set<ManiProject>();
    for (const child of this.children) {
      child.projects.forEach((p) => projects.add(p));
    }
    return [...projects];
  }

  /** Groups a flat list of branches into a tree using `/` as separator. */
  public static buildTree(
    branches: Array<GitBranch>
  ): Array<GitBranchFolder | GitBranch> {
    const root = new GitBranchFolder("", "");

    for (const branch of branches) {
      const segments = branch.name.split("/");
      let parent = root;
      for (let i = 0; i < segments.length - 1; i++) {
        const path = segments.slice(0, i + 1).join("/");
        let folder = parent.children.find(
          (c): c is GitBranchFolder =>
            c instanceof GitBranchFolder && c.path === path
        );
        if (!folder) {
          folder = new GitBranchFolder(segments[i], path);
          parent.children.push(folder);
        }
        parent = folder;
      }
      parent.children.push(branch);
    }

    root.sort();
    return root.children;
  }

  /** folders first, then branches, each alphabetically */
  private sort() {
    this.children.sort((a, b) => {
      const aFolder = a instanceof GitBranchFolder;
      const bFolder = b instanceof GitBranchFolder;
      if (aFolder !== bFolder) {
        return aFolder ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
    this.children.forEach((c) => c instanceof GitBranchFolder && c.sort());
  }
}
