import express from 'express'
import cors from 'cors'
import directoeryRoutes from './routes/directoeryRoutes.js'
import fileRouter from './routes/fileRoutes.js'

const app = express()
app.listen(8081)


app.use(express.json())
app.use(cors())

app.use('/directory', directoeryRoutes)
app.use('/files',fileRouter)


// // serving file for preview or downlaod
// app.get('/files/*filepath', (req, res) => {
//   const filePath = req.params.filepath

//   if (req.query.action === 'download') {
//     res.setHeader("content-disposition", "attachment")
//   }

//   const fullPath = path.join(import.meta.dirname, 'storage', ...filePath)
//   res.sendFile(fullPath)
// })

// // delelte file and delete folder
// app.delete('/files/*filepath', async (req, res) => {
//   const filepath = req.params.filepath
//   const fullpath = path.join('storage', ...filepath)
//   try {
//     await fs.rm(fullpath, {
//       recursive: true
//     })
//     res.json({ message: "File Deleted successfully" })
//   } catch (error) {
//     res.status(404).json({ message: "File not found" })
//   }
// })

// // rename file and rename folder
// app.patch('/files/*filepath', async (req, res) => {

//   const filePath = req.params.filepath ?? []
//   const { newFileName } = req.body


//   const olderPath = path.join('storage', ...filePath)
//   console.log('olderPath -> ', olderPath)



//   filePath[filePath.length - 1] = newFileName
//   const newPath = path.join('storage', ...filePath)
//   console.log('newPath -> ', newPath)



//   try {
//     await fs.rename(olderPath, newPath)
//     res.json({ message: "File is renamed successfully" })
//   } catch (error) {
//     res.status(404).json({ message: "got some error" })
//     console.log(`server error :: app.js :: update :: rename -> ${error.message}`)
//   }
// })

// // upload file
// app.post('/files/*filepath', async (req, res) => {
//   const filepath = req.params.filepath
//   const fullpath = path.join('storage', ...filepath)
//   try {
//     // const writeStream = createWriteStream(`./storage/${filename}`)
//     const fileHandler = await fs.open(fullpath, 'w+')
//     const writeStream = fileHandler.createWriteStream()

//     req.pipe(writeStream)
//     req.on('end', () => {
//       res.json({ message: "File is upload successfully" })
//     })
//   } catch (error) {
//     res.status(404).json({ message: "got some error" })
//     console.log(`server error :: app.js :: post :: upload -> ${error.message}`)
//   }
// })


