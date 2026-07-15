import dotenv from 'dotenv';
import express from 'express';
import app from './app';
import {connectDB} from './config/db';
import e from 'express';

dotenv.config();
const PORT = process.env.PORT || 5000;

// Connect to the database by starting the server

const startServer = async()=>{
    await connectDB();

    app.listen(PORT,()=>{
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();