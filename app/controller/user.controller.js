const User = require("../../app/models/user.models")
const bcryptjs = require('bcryptjs')
const jwt = require('jsonwebtoken')
const sendEmail = require("../../app/config/emailConfig");
const OtpModel = require("../../app/models/otp.model");

class UserController {
    dashboard(req, res) {
        return res.render("dashboard", {
            data: req.user
        });
    }
    login(req, res) {
        return res.render("login");
    }
    register(req, res) {
        return res.render("register");
    }
    async registerUser(req, res) {
        try {
            const { name, email, phone, password } = req.body;
            if (!name || !email || !phone || !password) {
                // return res.redirect('/register')
                console.log("All fields are required.")
                return res.status(401)
                    .json({
                        status: false,
                        message: "All fields are required",

                    })

            }
            const userExist = await User.findOne({ email });
            if (userExist) {
                console.log('user already exist');
                return res.redirect('/register')
            }

            const salt = await bcryptjs.genSalt(10);
            const hashPassword = await bcryptjs.hash(password, salt);

            const userdata = new User({
                name,
                email,
                phone,
                password: hashPassword,
            });

            const data = await userdata.save();

            // Send OTP email
            await sendEmail(req, user);
            return res.status(200).json({
                status: true,
                message: "User registered successfully and OTP sent to email for verification",
                data: data,
            });
            // if (data) {
            //     // console.log("Saved Data :",data);
            //     return res.status(201)
            //         .json({
            //             status: true,
            //             message: "User registered successfully",
            //             user: data
            //         })
            //     return res.redirect('/login')
            // }
        } catch (error) {
            console.log("Error i user resgister : ", error.message);

        }
    }

    async verifyOtp(req, res) {

        try {
            const { email, otp } = req.body;

            if (!email || !otp) {
                return res.status(400).json({ status: false, message: "All fields are required" });
            }
            const existingUser = await User.findOne({ email });

            // Check if email doesn't exists
            if (!existingUser) {
                return res.status(404).json({ status: "failed", message: "Email doesn't exists" });
            }

            // Check if email is already verified
            if (existingUser.isVerified) {
                return res.status(400).json({ status: false, message: "Email is already verified" });
            }
            // Check if there is a matching email verification OTP
            const emailVerification = await OtpModel.findOne({ userId: existingUser._id, otp });
            if (!emailVerification) {
                if (!existingUser.isVerified) {
                    // console.log(existingUser);
                    await sendEmail(req, existingUser);
                    return res.status(400).json({ status: false, message: "Invalid OTP, new OTP sent to your email" });
                }
                return res.status(400).json({ status: false, message: "Invalid OTP" });
            }
            // Check if OTP is expired
            const currentTime = new Date();
            // 15 * 60 * 1000 calculates the expiration period in milliseconds(15 minutes).
            const expirationTime = new Date(emailVerification.createdAt.getTime() + 15 * 60 * 1000);
            if (currentTime > expirationTime) {
                // OTP expired, send new OTP
                await sendEmail(req, existingUser);
                return res.status(400).json({ status: "failed", message: "OTP expired, new OTP sent to your email" });
            }
            // OTP is valid and not expired, mark email as verified
            existingUser.isVerified = true;
            await existingUser.save();

            // Delete email verification document
            await OtpModel.deleteMany({ userId: existingUser._id });
            return res.status(200).json({ status: true, message: "Email verified successfully" });


        } catch (error) {
            console.error(error);
            res.status(500).json({ status: false, message: "Unable to verify email, please try again later" });
        }

    }

    async loginUser(req, res) {
        try {
            const { email, password } = req.body
            if (!email || !password) {
                console.log('all filed is required');
                return res.redirect('/login')
                return res.status(401)
                    .json({
                        status: false,
                        message: "All fields are required",
                    })
            }
            const userExist = await User.findOne({ email })
            console.log(userExist);
            if (!userExist) {
                console.log('user does not exist');
                return res.redirect('/login')
            }
            const isMatch = await bcryptjs.compare(password, userExist.password)
            if (!isMatch) {
                console.log('invalid credentials');
                return res.redirect('/login')
            }
            if (userExist.isVerified == false) {
                return res.status(400).json({
                    status: false,
                    message: "User is not verified",
                });
            }
            if (isMatch && userExist.role == 'user') {
                //create token
                const Token = await jwt.sign({
                    id: userExist._id,
                    name: userExist.name,
                    email: userExist.email,
                    role: userExist.role
                }, process.env.JWT_SECRET, { expiresIn: '1d' })


                if (Token) {
                    res.cookie('token', Token, { maxAge: 86400000, httpOnly: true });
                    return res.redirect('/dashboard')
                    return res.status(200)
                        .json({
                            status: true,
                            message: "Successfully loggedIn",
                            user: userExist,
                            token: Token
                        })
                } else {
                    console.log('something went wrong');
                    return res.redirect('/login')
                    return res.status(401)
                        .json({
                            status: false,
                            message: "Failed in login",
                        })
                }


            }
            console.log('logon failed');
            return res.redirect('/login')

        } catch (error) {
            console.log(error.message)
        }
    }

    async logout(req, res) {
        res.clearCookie('token')
        return res.redirect('/login')
    }


    //admin section
    adminlogin(req, res) {
        return res.render('admin/login')
    }
    async adminloginstore(req, res) {
        try {
            const { email, password } = req.body
            if (!email || !password) {
                console.log('all filed is required');
                return res.redirect('/admin/login')
            }
            const userExist = await User.findOne({ email })
            //console.log(userExist);
            if (!userExist) {
                console.log('user does not exist');
                return res.redirect('/admin/login')
            }
            const isMatch = await brctpyjs.compare(password, userExist.password)
            if (!isMatch) {
                console.log('invalid credentials');
                return res.redirect('/admin/login')
            }
            if (isMatch && userExist.role == 'admin') {
                //create token
                const Token = await jwt.sign({
                    id: userExist._id,
                    name: userExist.name,
                    email: userExist.email,
                    role: userExist.role
                }, process.env.ADMIN_JWT_SECRET, { expiresIn: '1d' })


                if (Token) {
                    res.cookie('admintoken', Token, { maxAge: 86400000, httpOnly: true });
                    return res.redirect('/admin/dashboard')
                } else {
                    console.log('something went wrong');
                    return res.redirect('/admin/login')
                }


            }
            console.log('logon failed');
            return res.redirect('/admin/login')

        } catch (error) {
            console.log(error.message)
        }
    }
    admindashboard(req, res) {
        try {
            return res.render('admin/dashboard', {
                Admindata: req.admin
            })
        } catch (error) {
            console.log(error.message);

        }
    }




    async adminlogout(req, res) {
        res.clearCookie('admintoken')
        return res.redirect('/admin/login')
    }

    // manager
    managerlogin(req, res) {
        return res.render('manager/login');
    }

    async managerloginstore(req, res) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.redirect('/manager/login');
            }

            const userExist = await User.findOne({ email });
            if (!userExist) {
                return res.redirect('/manager/login');
            }

            const isMatch = await bcrypt.compare(password, userExist.password);
            if (!isMatch) {
                return res.redirect('/manager/login');
            }

            if (userExist.role !== 'manager') {
                return res.redirect('/manager/login');
            }

            const token = jwt.sign({
                id: userExist._id,
                name: userExist.name,
                email: userExist.email,
                role: userExist.role
            }, process.env.MANAGER_JWT_SECRET, { expiresIn: '1d' });

            res.cookie('managertoken', token, { maxAge: 86400000, httpOnly: true });
            return res.redirect('/manager/dashboard');
        } catch (error) {
            console.log("Error in manager login :", error.message);
            return res.redirect('/manager/login');
        }
    }

    managerdashboard(req, res) {
        try {
            return res.render('manager/dashboard', {
                Managerdata: req.manager
            })
        } catch (error) {
            console.log(error.message);

        }
    }

    async managerlogout(req, res) {
        res.clearCookie('managertoken')
        return res.redirect('/manager/login')
    }
}

module.exports = new UserController