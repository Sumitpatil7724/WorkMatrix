import cron from 'node-cron';
import { Workspace } from '../modules/workspace/workspace.model';

// Schedule the cleanup task to run every day at midnight

export const startWorkspaceCleanupJob = () => {

    //"0 0 * * *" Means Run every day at midnight
    cron.schedule('0 0 * * *', async () => { 
        console.log('Running workspace cleanup job...');

        const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds
        const cutoffDate = new Date(Date.now() - THIRTY_DAYS);

        const deletedWorkspaces = await Workspace.find({
            isDeleted: true,
            deletedAt: { $lte: cutoffDate }
        });

        for (const workspace of deletedWorkspaces) {
            // 🔥 Future: delete tasks, messages, members

            await Workspace.findByIdAndDelete({
                _id: workspace._id,
                isDeleted: true, // 🔥 condition check
            });
        }

        console.log(`Deleted ${deletedWorkspaces.length} old workspaces`);
   });

};
            