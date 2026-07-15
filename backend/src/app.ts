import express  from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import userRoutes from "./modules/user/user.routes";
import workspaceRoutes from "./modules/workspace/workspace.routes";
import roles from "./modules/role/role.routes";
import workspaceInviteRoutes from "./modules/workspaceInvite/workspaceInvite.routes";
import workspaceMemberRoutes from "./modules/workspaceMember/workspaceMember.routes";

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

app.get('/',(req,res)=>{
    res.status(200).json({
        success: true,
        message:"Welcome to WorkMatrix API"
    });
});

app.use("/api/users", userRoutes);
app.use("/api/workspaces", workspaceRoutes); 
app.use("/api",roles);
app.use("/api/workspace-invites",workspaceInviteRoutes);
app.use("/api/workspace-members", workspaceMemberRoutes);


export default app;
