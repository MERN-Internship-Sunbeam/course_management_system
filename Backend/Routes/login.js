const express = require('express')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const db = require('../utils/db')
const {success, error} = require('../utils/apiResponse')
const router = express.Router()

router.post("/login", async (req, res) => {
    const {email, password} = req.body
    const sql = "SELECT * FROM users WHERE email=?"
    const [rows] = await db.execute(sql, [email])
    if (rows.length == 0) {
        res.json(error("Invalid email or password"))
        return
    }

    const user = rows[0]
    if (await bcrypt.compare(password, user.password)) {
        // inactive accounts cannot log in
        if (user.status !== "active") {
            res.json(error("Account is inactive"))
            return
        }
        const token = jwt.sign({id: user.user_id, role: user.role}, process.env.JWT_SECRET)
        res.json(success({token, id: user.user_id, name: user.name, email: user.email, role: user.role}))
    } else
        // if password doesn't match, return error
        res.json(error("Invalid email or password"))
})

module.exports = router
