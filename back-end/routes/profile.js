import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken'
import { getAccountById, updateAccountById, deleteAccountById } from './auth.js'

const router = express.Router() //route that is for profile page backend

//get method to retrieve profile info
router.get('/', async (req, res) => {
    //function to work with mockaroo data
    //     //not allowing null profiles as acceptable
    //     if (!profile) {
    //         return res.status(404).json({
    //             error: "Profile does not exist"
    //         })
    //     }
    //     res.json(profile)
    // })


    //reading auth sent by react
    const authorization = req.get('Authorization') ?? ''
    const token = authorization.match(/^Bearer ([^\s]+)$/i)

    if (!token) {
        return res.status(401).json({
            error: "Authentication required"
        })
    }
    try {   //verifying token using same auth.js secret
        const jwtSecret = process.env.JWT_SECRET ?? "development-only-secret-change-before-deploy"
        const decoded = jwt.verify(token[1], jwtSecret)
        // Load this user's saved profile from MongoDB.
        const account = await getAccountById(decoded.sub)

        if (!account) {
            return res.status(404).json({
                error: "Profile does note exist"
            })
        }
        res.json({
            id: account.id,
            username: account.username,
            name: account.name,
            email: account.email,
            age: account.age
        })
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
                error: "Invalid token"
            })
        }
        throw error
    }
})

//put method to update profile info
router.put('/', async (req, res) => {

    //function to work with mockaroo data
    //      const { username, name, email, age } = req.body ?? {}
    //     if (!username || !name || !email || age === undefined || age === '') {
    //         return res.status(400).json({
    //             error: "Please fill in all fields"
    //         })
    //     }

    //     profile = {
    //         ...profile,
    //         username,
    //         name,
    //         email,
    //         age: Number(age)
    //     }

    //     res.json({
    //         message: "Profile updated successfully",
    //         profile
    //     })
    // })



    const authorization = req.get('Authorization') ?? ''
    const token = authorization.match(/^Bearer ([^\s]+)$/i)

    if (!token) {
        return res.status(401).json({
            error: "Authentication required"
        })
    }
    try {
        const jwtSecret = process.env.JWT_SECRET ?? "development-only-secret-change-before-deploy"
        const decoded = jwt.verify(token[1], jwtSecret)

        // Load the saved account before applying profile changes.
        const account = await getAccountById(decoded.sub)
        if (!account) {
            return res.status(404).json({
                error: "Profile does not exist"
            })
        }
        const { username, name, email, age } = req.body ?? {}

        if (
            Object.hasOwn(req.body ?? {}, "password") ||    //checking if user is trying to change password in this route
            Object.hasOwn(req.body ?? {}, "passwordHash")   //user must first verify current password to update/change their passowrd
        ) {
            return res.status(400).json({
                error: "Password change requires current password"
            })
        }
        const updatedUsername = typeof username == "string" ? username.trim().toLowerCase() : ''
        const updatedName = typeof name === 'string' ? name.trim() : ''
        const updatedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
        const updatedAge = Number(age)

        if (
            !/^[a-zA-Z0-9_]{3,30}$/.test(updatedUsername) ||
            !updatedName || updatedName.length > 80 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updatedEmail) ||
            updatedEmail.length > 254 ||
            age === undefined || age === '' ||
            !Number.isInteger(updatedAge) ||
            updatedAge < 0 || updatedAge > 130
        ) {
            return res.status(400).json({
                error: "Please input valid information"
            })
        }
        const changes = {
            username: updatedUsername,
            name: updatedName,
            email: updatedEmail,
            age: updatedAge
        }

        const updatedAccount = await updateAccountById(account.id, changes)
        if (updatedAccount === false) {
            return res.status(409).json({
                error: "Username or email is already used"
            })
        }
        if (!updatedAccount) {
            return res.status(404).json({
                error: "Profile does not exist"
            })
        }
        res.json({
            message: "Profile updated successfully",
            profile: {
                id: updatedAccount.id,
                username: updatedAccount.username,
                name: updatedAccount.name,
                email: updatedAccount.email,
                age: updatedAccount.age
            }
        })
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
                error: "Invlaid token"
            })
        }
        throw error
    }
})

//logic for deleteing a profile
router.delete('/', async (req, res) => {
    // if (!profile) {
    //     return res.status(404).json({
    //         error: "Profile does not exist"
    //     })
    // }
    // profile = null
    // res.json({
    //     message: "Profile deleted successfully"
    // })

    const authorization = req.get("Authorization") ?? ''
    const token = authorization.match(/^Bearer ([^\s]+)$/i)

    if (!token) {
        return res.status(401).json({
            error: "Authentication required"
        })
    }
    try {
        const jwtSecret = process.env.JWT_SECRET ?? "development-only-secret-change-before-deploy"
        const decoded = jwt.verify(token[1], jwtSecret)

        // Find and delete this user's saved account.
        const account = await getAccountById(decoded.sub)
        if (!account) {
            return res.status(404).json({
                error: "Profile foes not exist"
            })
        }
        await deleteAccountById(account.id)
        res.json({
            message: "Profile Deleted successfully"
        })
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
                error: "Invalid token"
            })
        }
        throw error
    }


})

//tracking users accessibiliy preferences 
const defaultAccessibility = {
    sizeIndex: 1,
    darkMode: false,
    lowContrast: false
}

async function authenticateAccount(req, res, next) {  //this is the middleware that checks users JWT toekn before allowing access to the route
    const authorization = req.get("Authorization") ?? ""    //if token valid we can save the users account in req.account for use in the route
    const token = authorization.match(/^Bearer ([^\s]+)$/i)

    if (!token) {
        return res.status(401).json({
            error: "Authentication required",
        })
    }

    try {
        const jwtSecret = process.env.JWT_SECRET ?? "development-only-secret-change-before-deploy"
        const decoded = jwt.verify(token[1], jwtSecret) //checking if JWT has valid signature 
        const account = await getAccountById(decoded.sub) //retreives account with the id stored in the JWT 

        if (!account) {
            return res.status(401).json({
                error: "Account not found"
            })
        }
        req.account = account
        next()
    }
    catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
                error: "Invalid token",
            })
        }
        next(error)
    }
}
//getting the users preferences on accessibility 
router.get("/accessibility", authenticateAccount, (req, res) => {
    res.json({
        accessibility: req.account.accessibility ?? defaultAccessibility,

    })
})

//putting the users updated preferences on accessibility 
router.put("/accessibility", authenticateAccount, async (req, res) => {
    const { sizeIndex, darkMode, lowContrast } = req.body ?? {}

    //makings sure accessibility inputs are valid before saving them to the users account
    if (!Number.isInteger(sizeIndex) || sizeIndex < 0 || sizeIndex > 4 || typeof darkMode !== "boolean" || typeof lowContrast !== "boolean") {
        return res.status(400).json({
            error: "Invalid accessibility settings"
        })
    }
    req.account.accessibility = {
        sizeIndex,
        darkMode,
        lowContrast
    }
    // save the new settings to MongoDB
    await req.account.save()
    res.json({
        message: "Preferences saved!",
        accessibility: req.account.accessibility,
    })
})
router.put("/change-password", authenticateAccount, async (req, res) => {
    const { currentPassword, newPassword } = req.body ?? {}
    if (
        typeof currentPassword !== "string" ||
        currentPassword.length == 0 ||
        Buffer.byteLength(currentPassword, "utf8") > 72 ||
        typeof newPassword !== "string" ||
        newPassword.length < 8 ||
        Buffer.byteLength(newPassword, "utf8") > 72
    ) {
        return res.status(400).json({
            error: "Invalid Password"
        })
    }
    const account = await getAccountById(req.account.id).select("+passwordHash") //get the account again, this time with the password hash

    const passwordMatches = await bcrypt.compare(   //comparing the current password provided by the user with the hashed password stored in the account
        currentPassword,
        account.passwordHash
    )

    if (!passwordMatches) { //if password is incorrect we reject the password change
        return res.status(401).json({
            error: "Incorrect current password"
        })
    }
    if (currentPassword === newPassword) {  //we do not allow the for the current password to be the same as the new password
        return res.status(400).json({
            error: "New password cannot be the same as current password"
        })
    }
    const newPasswordHash = await bcrypt.hash(newPassword, 12)  //hashing the new password for security  and updating it to users account 
    const updatedAccount = await updateAccountById(account.id, {
        passwordHash: newPasswordHash
    })
    if (!updatedAccount) {
        return res.status(500).json({
            error: "Password change failed"
        })
    }
    return res.status(200).json({   //letting frontend know password change was successful
        message: "Password changed successfully"
    })
})

export default router