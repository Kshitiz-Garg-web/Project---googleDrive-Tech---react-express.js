import express from 'express'
import cors from 'cors'
import { createWriteStream } from 'node:fs'
import fs from 'node:fs/promises'
import path from 'node:path'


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


// serving file for preview or downlaod
app.get('/files/*filepath', (req, res) => {
  const filePath = req.params.filepath

  if (req.query.action === 'download') {
    res.setHeader("content-disposition", "attachment")
  }

  const fullPath = path.join(import.meta.dirname, 'storage', ...filePath)
  res.sendFile(fullPath)
})

// delelte file and delete folder
app.delete('/files/*filepath', async (req, res) => {
  const filepath = req.params.filepath
  const fullpath = path.join('storage', ...filepath)
  try {
    await fs.rm(fullpath, {
      recursive: true
    })
    res.json({ message: "File Deleted successfully" })
  } catch (error) {
    res.status(404).json({ message: "File not found" })
  }
})

// rename file and rename folder
app.patch('/files/*filepath', async (req, res) => {

  const filePath = req.params.filepath ?? []
  const { newFileName } = req.body


  const olderPath = path.join('storage', ...filePath)
  console.log('olderPath -> ', olderPath)



  filePath[filePath.length - 1] = newFileName
  const newPath = path.join('storage', ...filePath)
  console.log('newPath -> ', newPath)



  try {
    await fs.rename(olderPath, newPath)
    res.json({ message: "File is renamed successfully" })
  } catch (error) {
    res.status(404).json({ message: "got some error" })
    console.log(`server error :: app.js :: update :: rename -> ${error.message}`)
  }
})

// upload file
app.post('/files/*filepath', async (req, res) => {
  const filepath = req.params.filepath
  const fullpath = path.join('storage', ...filepath)
  try {
    // const writeStream = createWriteStream(`./storage/${filename}`)
    const fileHandler = await fs.open(fullpath, 'w+')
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

// serving directory
app.get("/directory{/*dirname}", async (req, res, next) => {
  const dirname = req.params.dirname ?? []
  console.log(dirname)
  const directoryPath = path.join(...dirname)


  console.log(directoryPath)
  const fullPath = `./storage/${directoryPath ? directoryPath : ""}`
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


// create directory
app.post('/directory{/*dirname}', async (req, res, next) => {
  const dirname = req.params.dirname ?? []
  console.log('dirname -> ', dirname)
  const { newFolderName } = req.body
  console.log('folderName -> ', newFolderName)
  const fullpath = path.join('storage', ...dirname, newFolderName)
  console.log('fullpath -> ', fullpath)

  try {
    await fs.mkdir(fullpath)
    res.json({ message: "directory is added successfully " })
  } catch (error) {
    console.log(error)
    res.json({ message: "directory is not added" })
  }
})

// delete directory

