const User = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const publishMessage = require("../services/rabbitmq");

exports.registerUser = async (req, res) => {
    try {
        const {username,email,password} = req.body;

        const hashedPassword =
            await bcrypt.hash(password, 10);

        const user = await User.create({
            username,
            email,
            password: hashedPassword
        });
        //produire message
        await publishMessage(
            "user.created",
            user
        );
        res.status(201).json({
            message: "Utilisateur créé",
            user
        });
    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};

// ======================
// LOGIN
// ======================

exports.loginUser = async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;

        const user =
            await User.findOne({ email });

        if (!user) {

            return res.status(404).json({
                message: "Utilisateur introuvable"
            });
        }

        const valid =
            await bcrypt.compare(
                password,
                user.password
            );

        if (!valid) {

            return res.status(401).json({
                message: "Mot de passe incorrect"
            });
        }

        if (user.role === "banned") {

            return res.status(403).json({
                message: "Compte banni"
            });
        }

        const token = jwt.sign(

            {
                id: user._id,
                role: user.role
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "1d"
            }
        );

        res.json({
            token
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};

// ======================
// BAN USER
// ======================

exports.banUser = async (req, res) => {

    try {

        const user =
            await User.findByIdAndUpdate(

                req.params.id,

                {
                    role: "banned"
                },

                {
                    new: true
                }
            );

        if (!user) {

            return res.status(404).json({
                message: "Utilisateur introuvable"
            });
        }

        await publishMessage(
            "user.banned",
            user
        );

        res.json({
            message: "Utilisateur banni",
            user
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
};