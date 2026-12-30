const express=require('express')
const dotenv=require('dotenv');
dotenv.config();
const db = require('./utils/db')
const {success, error} = require('./utils/apiResponse')
const usersRouter = require('./Routes/users')
const coursesRouter = require('./Routes/courses')


const app=express()
app.use(express.json())

app.use("/users", usersRouter)
app.use("/courses", coursesRouter)

app.get("/test", (req, res) => {
    res.json(success("Server started successfully"))
})


app.listen(process.env.PORT,(err)=>{  
    if(!err)
    console.log(`Server started at port  ${process.env.PORT}`)
    else
        console.log("server failed ",err)  
})



