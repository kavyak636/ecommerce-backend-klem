const express=require('express')
const cors=require('cors')
const bcrypt=require('bcrypt')
const jwt=require('jsonwebtoken')
const dotenv=require('dotenv')
dotenv.config()
const{rateLimit}=require('express-rate-limit')
const app=express();
const port=process.env.PORT
let secreatekey=process.env.SECREATKEY

const mongoose=require('mongoose')
 async function connection(){
  await mongoose.connect(process.env.MONGODBURL)
  
}

let productschema=new mongoose.Schema({
  title:{type:String,required:true},
  price:{type:Number,required:true},
  image:{type:String,required:true},
})

const productsmodel=mongoose.model('products',productschema)

let userschema=new mongoose.Schema({
  email:{type:String,required:true,unique:true},
  username :{type:String,required:true},
  password:{type:String,required:true},

})
let finalusers=mongoose.model('users',userschema)

const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	limit: 10, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
	standardHeaders: 'draft-8', // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
	ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
	// store: ... , // Redis, Memcached, etc. See below.
})

app.use(cors())

app.use(limiter)

app.use(express.json())



 app.get('/',(req,res)=>{
    res.json({
        msg:"server is active"
    })
 })
 
 
 app.post('/products',async (req,res)=>{
  try{
    const{title,price,image} = req.body
    await productsmodel.create({title,price,image})
    res.status(201).json({msg:"products are added successfully"})
    } catch(error){
    res.json({
      msg:error.message
      
    })
  }
})
  
 app.get('/products',async (req,res)=>{
  try{
    //const{title,price,image} = req.body
     //await productsmodel.create({title,price,image})
    // res.status(201).json({msg:"products are added successfully"})
    let products=await productsmodel.find()
    res.status(200).json(products)
   } catch(error){
    res.json({
      "msg":error.message
    })
   }
  
 })

 app.delete('/products',async (req,res)=>{
  try{
    //const{title,price,image} = req.body
     //await productsmodel.create({title,price,image})
    // res.status(201).json({msg:"products are added successfully"})
    let products=await productsmodel.findByIdAndDelete('695764d93d04bfbc6e267557')
    res.status(200).json({msg:"products delete successfully"})
   } catch(error){
    res.json({
      msg:error.message
    })
   }
  
 })
  app.put('/products',async (req,res)=>{
  try{
    //const{title,price,image} = req.body
     //await productsmodel.create({title,price,image})
    // res.status(201).json({msg:"products are added successfully"})
    let products=await productsmodel.findByIdAndUpdate('695764d93d04bfbc6e267558',{title:"women watch"})
    res.status(200).json({msg:"products updated successfully"})
   } catch(error){
    res.json({
      msg:error.message
    })
   }
  
 })


 //login
 app.post('/login',async(req,res)=>{
  try{
    const{email,password}=req.body;
    let users=await finalusers.findOne({email})
    if(!users) return res.json('invalid credentials')
    let checkpassword=await bcrypt.compare(password,users.password)
    if(!checkpassword) return res.json({"msg":"email or password incorrect"})
      let payload={email:email}
      let token=await jwt.sign(payload,secreatekey,{expiresIn:'1hr'})
      res.json({"msg":"login successful",token})

  }catch(error){
   res.json({"msg":error.message})
  }
 })

  

 app.post('/register',async(req,res)=>{
  try{
    const{email,username,password}=req.body
    let users=await finalusers.findOne({email})
    if (users) return res .json({msg:"user already exists"})
      let hashedpassword=await bcrypt.hash(password,10)
    finalusers.create({email,username,password:hashedpassword})
    res.status(201).json({msg:"registration success"})
  }catch (error){
    res.json({msg:"error.message"})
  }
 })
  





 app.listen(port,async () => {
    console.log('the server is running on ${port}')
    connection();
    console.log('db connected')
   

 

 });


