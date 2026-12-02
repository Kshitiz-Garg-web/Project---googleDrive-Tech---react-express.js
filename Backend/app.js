import express from 'express'
import cors from 'cors'
import { createWriteStream } from 'node:fs'
import fs from 'node:fs/promises'


const app = express()
app.listen(8081)

// async function serveDirectory(reqPath, res) {
//   const storagePath = `./storage${reqPath}`
//   console.log('-> ', storagePath)
//   const urlPath = reqPath === '' ? reqPath : reqPath
//   // //const itemPath = `${urlPath}/${encodeURIComponent(item)}`
//   const arr = await fs.readdir(storagePath)
//   const storageList = arr.filter((item) => item !== '.gitkeep')
//   // res.setHeader("Content-Type", mime.lookup('json'))
//   // res.end(JSON.stringify(storageList))
//   res.json(storageList)
// }
// function getInfoFromUrl(req) {
//   const actualUrl = decodeURIComponent(req.url)
//   const [reqPath, queryString] = actualUrl.split("?")
//   const queryParams = {}

//   queryString?.split("&").forEach((pair) => {
//     const [key, value] = pair.split("=")
//     queryParams[key] = value
//   })

//   // ---about fileName---
//   const allLevels = reqPath.split('/')
//   const fileName = allLevels[allLevels.length - 1]
//   // ---about fileName---

//   return {
//     actualUrl,
//     reqPath,
//     queryParams,
//     fileName
//   }
// }

app.use(express.json())
// app.use((req, res, next) => {
//   res.set('Access-Control-Allow-Origin', "*")
//   res.set('Access-Control-Allow-Methods', '*')
//   res.set('Access-Control-Allow-Headers', "*")
//   // console.log('rew.url-> ', req.url)
//   next()
// })
app.use(cors())


// // here we are sending , serving whole folder
// app.use((req, res, next) => {
//   if (req.query.action === 'download') {
//     res.setHeader("content-disposition", "attachment")
//   }
//   const serveStatci = express.static('storage')
//   serveStatci(req,res,next)
// })
// // here we are sending a paticlauer file , we have more control 
app.get('/files/:filename', (req, res) => {
  const { filename } = req.params
  if (req.query.action === 'download') {
    res.setHeader("content-disposition", "attachment")
  }
  res.sendFile(`${import.meta.dirname}/storage/${filename}`)
})

// delelte file
app.delete('/files/:filename', async (req, res) => {
  const { filename } = req.params
  console.log('we will delete to this file soon - ', filename)
  try {
    await fs.rm(`storage/${filename}`)
    res.json({ message: "File Deleted successfully" })
  } catch (error) {
    res.status(404).json({ message: "File not found" })
  }
})

// rename file
app.patch('/files/:filename', async (req, res) => {
  const { filename } = req.params
  const { newFileName } = req.body
  try {
    await fs.rename(`storage/${filename}`, `storage/${newFileName}`)
    res.json({ message: "File is renamed successfully" })
  } catch (error) {
    res.status(404).json({ message: "got some error" })
    console.log(`server error :: app.js :: update :: rename -> ${error.message}`)
  }
})

// upload file
app.post('/files/:filename', async (req, res) => {
  const { filename } = req.params
  try {
    // const writeStream = createWriteStream(`./storage/${filename}`)
    const fileHandler = await fs.open(`./storage/${filename}`, 'w+')
    const writeStream = fileHandler.createWriteStream()

    req.pipe(writeStream)
    req.on('end', () => {
      res.json({ message: "File is upload successfully" })
    })
  } catch (error) {
    res.status(404).json({ message: "got some error" })
    console.log(`server error :: app.js :: post :: upload -> ${error.message}`)
  }
})

// get 
app.get("/directory{/:dirname}", async (req, res, next) => {
  const { dirname } = req.params;
  console.log(dirname)
  const fullPath = `./storage/${dirname ? dirname : ""}`
  console.log(fullPath)
  const storageList = await fs.readdir(fullPath)
  const directoryList = []
  for (const item of storageList) {
    const itemInfo = await fs.stat(`${fullPath}/${item}`)
    directoryList.push({
      name: item,
      isDirectory: itemInfo.isDirectory()
    })
  }
  res.json(directoryList)
})
