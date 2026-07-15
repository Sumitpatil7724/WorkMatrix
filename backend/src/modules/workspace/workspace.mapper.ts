import { IWorkspace, WorkspaceDTO } from "./workspace.types";

export const mapWorkspace = (workspace: IWorkspace): WorkspaceDTO => ({
  _id: workspace._id.toString(),
  companyName: workspace.companyName,
  licenceNumber: workspace.licenceNumber,
  industryType: workspace.industryType,
  description: workspace.description,
  isVerified: workspace.isVerified,
  owner: workspace.owner.toString(),
});

