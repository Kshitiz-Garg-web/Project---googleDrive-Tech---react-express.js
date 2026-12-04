
import { useState, useId } from 'react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'


function DirectoryView() {
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [folderItems, setFolderItems] = useState([])
  const BASE_URL = 'http://192.168.29.22:8081'
  const [uploading, setUploading] = useState(null)
  const [alert, setAlert] = useState("")
  const [editMode, setEditMode] = useState(false)
  const [editInputValue, setEditInputValue] = useState('')
  const id = useId()
  const [oldFilename, setOldFilename] = useState(null)
  const [trigerRender, setTrigerRender] = useState(false)
  const [alertMsg, setAlertMsg] = useState(null)
  const [newFolderName, setNewFolderName] = useState('')
  const { '*': directoryName } = useParams()



  useEffect(() => {
    serverCallGetFolder(BASE_URL)
    setTrigerRender(false)
  }, [trigerRender, directoryName])


  async function editModeHandler(filename) {
    console.log(filename)
    setEditMode(true)
    setOldFilename(filename)
    setEditInputValue(filename)
  }

  async function editHandler(e) {
    // console.log(e)
    console.log(e.target.value)
    setEditInputValue(e.target.value)
  }

  function alertMessag(msg) {
    setAlertMsg(msg)
    setTimeout(() => {
      setAlertMsg(null)
    }, 2000)
  }

  async function server_call_create_repository() {
    const res = await fetch(`${BASE_URL}/directory/${directoryName ? directoryName : ''}`, {
      body: JSON.stringify({ newFolderName }),
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
    })
    const data = await res.json()
    setNewFolderName("")
    alertMessag(data.message)
    setTrigerRender(true)
  }


  function serverCallGetFolder(BASE_URL) {
    fetch(`${BASE_URL}/directory/${directoryName}`)
      .then((res) => res.json())
      .then((data) => {
        console.log(data)
        setIsLoading(false)
        setFolderItems(data)
      }).catch((error) => {
        setError(error)
        console.log("frontend :: app.js :: error :: ", error)
      })
  }

  async function serverCallUploadHandler(e) {
    const files = e.target.files
    const file = files[0]
    const filename = file.name
    // console.log(file)
    // const readStream = await file.stream()
    // console.log(readStream)
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${BASE_URL}/files/${directoryName ? directoryName + '/' : ""}${filename}`, true)
    // xhr.setRequestHeader("filename", `${file.name}`)
    xhr.addEventListener('load', () => {
      // console.log(xhr.response)
    })
    xhr.upload.addEventListener("loadstart", (event) => {
      // console.log(`${0} %`)
    });
    xhr.upload.addEventListener("progress", (event) => {
      const totalFileSize = file.size
      let amountLoaded = (event.loaded / totalFileSize) * 100
      amountLoaded = Math.round(amountLoaded)
      console.log(`${amountLoaded} %`)
      setUploading(amountLoaded)
    });
    xhr.addEventListener('loadend', () => {
      setUploading(null)
      setAlert('File is uploaded sucessfully')
      setTimeout(() => {
        setAlert("")
      }, 2000);
      // setTrigerRender(true)
      serverCallGetFolder(BASE_URL)
    })
    xhr.send(file)
  }

  async function serverCallToEdit() {
    console.log(oldFilename)
    const res = await fetch(`${BASE_URL}/files/${directoryName ? directoryName + '/' : ""}${oldFilename}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "newFileName": editInputValue
      })
    }
    )
    const result = await res.json()
    alertMessag(result.message)
    setEditInputValue("")
    setEditMode(false)
    setTrigerRender(true)
  }

  async function serverCallDeleteHandler(filename) {
    await fetch(`${BASE_URL}/files/${directoryName ? directoryName + '/' : ""}${filename}`, {
      method: "DELETE",
    })
      .then((res) => res.json())
      .then((data) => {
        alertMessag(data.message)
      })
    setTrigerRender(true)
  }


  if (error) {
    return <h2>something went wrong</h2>
  } else if (isLoading) {
    return <h2>Loading.....</h2>
  } else {
    return <div>
      <h1>Our Storage</h1>
      <input onChange={serverCallUploadHandler} id="fileInput" type="file" multiple></input>
      {uploading !== null ? `${uploading} % File is Uploading...` : ""}
      {alert !== null ? alert : ""}
      {alertMsg !== null ? alertMsg : ""}
      {/* edit mode */}
      {editMode ? <div>
        <input value={editInputValue} onInput={editHandler} name='inputfiled' />
        <button onClick={serverCallToEdit}>sumbit</button>
      </div> : ""}

      <div className="container_2">
        <input type="text" onChange={(e) => setNewFolderName(e.target.value)} value={newFolderName} />
        <button onClick={server_call_create_repository}>Add Folder</button>
      </div>

      {folderItems.map(({ name, isDirectory }, i) => {
        return <div key={i}>

          <span>{`${i + 1}. `}</span>

          {isDirectory ? <span>&#128193;</span> : <span>&#128196;</span>}

          <span>{name}</span>&nbsp;

          {/* {isDirectory && <a href={`${directoryName}/$
          {name}`}>open</a>} */}
          {isDirectory && <Link to={`./${name}`}>open</Link>}


          {!isDirectory && <a href={`${BASE_URL}/files/${directoryName}/${encodeURIComponent(name)}?action=open&happy=true&enjoy=false`}>open</a>}

          {!isDirectory && <a href={`${BASE_URL}/files/${directoryName}/${encodeURIComponent(name)}?action=download&happy=true&enjoy=false`}>download</a>}

          <button onClick={() => editModeHandler(name)}>edit</button>

          <button onClick={() => serverCallDeleteHandler(name)}>delete</button>

          <br></br>
        </div>
      })}
    </div >
  }

}

export default DirectoryView
