const express=require('express')
const dotenv=require('dotenv');
dotenv.config();
const db = require('./utils/db')
const {success, error} = require('./utils/apiResponse')
const usersRouter = require('./Routes/users')
const coursesRouter = require('./Routes/courses')
const loginRouter=require('./Routes/login')
const modulesRouter = require('./Routes/modules')
const dashboardsRouter=require('./Routes/dashboard')
const daily_scheduleRouter=require('./Routes/daily_schedule')
const weekly_scheduleRouter=require('./Routes/weeklyschedule')
const teaching_logRouter=require('./Routes/teachinglog')
const app=express()


app.use(express.json())
app.use("/users", usersRouter)
app.use("/courses", coursesRouter)
app.use("/",loginRouter)
app.use("/modules",modulesRouter)
app.use("/dashboard",dashboardsRouter)
app.use("/dailyschedule",daily_scheduleRouter)
app.use("/weeklyschedule",weekly_scheduleRouter)
app.use("/teachinglog",teaching_logRouter)

app.get("/test", (req, res) => {
    res.json(success("Server started successfully"))
})

app.listen(process.env.PORT,(err)=>{  
    if(!err)
    console.log(`Server started at port  ${process.env.PORT}`)
    else
        console.log("server failed ",err)  
})



