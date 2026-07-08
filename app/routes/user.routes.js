const express=require('express');
const UserController=require('../../app/controller/user.controller')
const router=express.Router();
const AuthCheck=require('../../app/middleware/auth.check')
const AdminAuthCheck=require('../../app/middleware/admin.auth.check')
const ManagerAuthCheck=require('../../app/middleware/manager.auth.check')

router.get('/register/page',UserController.register)
router.post('/register',UserController.registerUser)
router.get('/login/page',UserController.login)
router.get('/login',UserController.loginUser)
router.get('/dashboard',AuthCheck,UserController.dashboard);
router.get('/logout',AuthCheck,UserController.logout);
router.post('/verify-otp',UserController.verifyOtp)

//admin
router.get('/admin/login',UserController.adminlogin)
router.post('/admin/login/store',UserController.adminloginstore)
router.get('/admin/dashboard',AdminAuthCheck,UserController.admindashboard);
router.get('/admin/logout',AdminAuthCheck,UserController.adminlogout);

//manager
router.get('/manager/login',UserController.managerlogin)
router.post('/admin/login/store',UserController.managerloginstore)
router.get('/admin/dashboard',ManagerAuthCheck,UserController.managerdashboard);
router.get('/admin/logout',ManagerAuthCheck,UserController.managerlogout);





module.exports =router