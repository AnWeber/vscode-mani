import * as vscode from "vscode";

import { GitBranchFolder } from "../git";

export class GitBranchFolderTreeItem extends vscode.TreeItem {
  public constructor(folder: GitBranchFolder) {
    super(folder.name, vscode.TreeItemCollapsibleState.Collapsed);
    this.id = `branchFolder:${folder.path}`;
    this.iconPath = vscode.ThemeIcon.Folder;
    this.contextValue = "branchFolder";
  }
}
