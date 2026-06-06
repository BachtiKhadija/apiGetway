const express = require("express");
const router = express.Router();
const {registerUser,loginUser,banUser}=require("./userController");

router.post("/register",registerUser);
router.post("/login",loginUser);
router.put("/ban/:id",banUser);
module.exports = router;
