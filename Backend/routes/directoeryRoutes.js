import express from 'express'
import fs from 'node:fs/promises'
import path from 'node:path'

const router = express.Router()

// create directory
router.post('{/*dirname}', async (req, res, next) => {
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

// serving directory
router.get("{/*dirname}", async (req, res, next) => {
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

export default router 