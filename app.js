const express = require("express");
const connectDB =require("./db");
const userRoutes =require("./userRoutes");
require("dotenv").config();
connectDB();
const app = express();
app.use(express.json());
app.use("/users",userRoutes);
app.listen(3001,()=>{console.log("User Service");});
