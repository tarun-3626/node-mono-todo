import express from 'express'
import path from 'path'
import { MongoClient, ObjectId } from 'mongodb';


const app = express();
//app.set('view engine',ejs);
const publicPath = path.resolve('public')
app.use(express.static(publicPath));

const dbName = "node-project";
const collectionName = "todo";
const url = "mongodb://localhost:27017/"
const client = new MongoClient(url)

const connection = async () => {
    const connect = await client.connect();
    return connect.db(dbName)



}

app.use(express.urlencoded({ extended: false }));
app.get("/", async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.find().toArray();
    console.log(result);
    resp.render("List", { result })
})

app.get("/add", (req, resp) => {
    resp.render("add")
})

app.get("/update", (req, resp) => {
    resp.render("update")
})

app.post("/update", (req, resp) => {
    resp.redirect("/")
})

app.post("/add", async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName)
    const result = collection.insertOne(req.body)
    if (result) {
        resp.redirect("/")
    } else {
        resp.redirect("/add")
    }

})

app.get("/delete/:id", async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName)
    const result = collection.deleteOne({ id: new ObjectId(req.params.id) })
    if (result) {
        resp.redirect("/")
    } else {
        resp.send("/some error")
    }

})

app.get("/update/:id", async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName)
    const result = collection.FindOne({ id: new ObjectId(req.params.id) })
    console.log(result);
    if (result) {
        resp.render("update,{result}")
    } else {
        resp.send("some error")
    }
    resp.send("ok")
})

app.post("/update/:id", async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName)
    const filter = { _id: new ObjectId(req.params.id) }
    const updateData = { $set: { tittle: req.body.title, description: req.body.description } }
    const result = collection.updateOne(filter, updateData)

    if (result) {
        resp.redirect("/")
    } else {
        resp.send("some error")
    }

})

app.post("/multi-delete", async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    console.log(req.body.selectedTask);
//check array 
    let selectedTask=undefined
if (Array.isArray(req.body.selectedTask)){
    selectedTask =req.body.selectedTask.map((id)=> new ObjectId(id))
}
  else{
    selectedTask= [new ObjectId(req.body.selectedTask)]
  }
    console.log(selectedTask );
    const result = await collection.deleteMany(_id,{$in:selectedTask})
   
    if (result) {
       resp.redirect("/")
      } else {
      resp.send("some error")
 
      }
  
    })

    app.listen(3200)