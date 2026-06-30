require('dotenv').config()
const express=require("express")
const ejs=require('ejs')
const path=require('path')
const cors=require('cors')
const cookieParser=require('cookie-parser')
const connectDB=require("./app/config/db")
const UserRouter=require('./app/routes/user.routes')


connectDB()

const app = express()

//setup ejs
app.set('view engine','ejs');
app.set('views','views')

//cors
app.use(cors())

app.use(cookieParser())



//middleware
app.use(express.json());
app.use(express.urlencoded({extended:false}))

// Router
// app.use('/',(req,res)=>{
//     return res.render("adminDashboard")
// })
app.use('/api/user/role',UserRouter)
PORT = process.env.PORT

app.listen(PORT,(error) =>{
    if(error){
        console.log(error);
    }else{
        console.log("server is running on port ",`http://localhost:${PORT}`);
    }
})