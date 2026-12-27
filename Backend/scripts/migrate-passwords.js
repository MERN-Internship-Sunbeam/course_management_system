const bcrypt = require('bcrypt')
const db = require('../utils/db')

const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/

async function migratePasswords() {
    const connection = await db.getConnection()

    try {
        await connection.beginTransaction()
        const [users] = await connection.execute(
            'SELECT user_id, password FROM users'
        )

        let migrated = 0
        let alreadyHashed = 0

        for (const user of users) {
            if (typeof user.password !== 'string' || user.password.length === 0) {
                throw new Error(`User ${user.user_id} has no password`)
            }

            if (BCRYPT_HASH_PATTERN.test(user.password)) {
                alreadyHashed++
                continue
            }

            const hashedPassword = await bcrypt.hash(user.password, 10)
            const [result] = await connection.execute(
                'UPDATE users SET password=? WHERE user_id=?',
                [hashedPassword, user.user_id]
            )

            if (result.affectedRows !== 1) {
                throw new Error(`Failed to update user ${user.user_id}`)
            }

            migrated++
        }

        await connection.commit()
        console.log(
            `Password migration complete: ${migrated} migrated, ${alreadyHashed} already hashed`
        )
    } catch (err) {
        await connection.rollback()
        throw err
    } finally {
        connection.release()
    }
}

migratePasswords()
    .then(() => db.end())
    .catch((err) => {
        console.error('Password migration failed:', err.message)
        db.end()
        process.exitCode = 1
    })
