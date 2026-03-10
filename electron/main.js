const { app, BrowserWindow, ipcMain } = require("electron")
const path = require("path")

let win

function createWindow() {

  const isDev = !app.isPackaged

  win = new BrowserWindow({

    width: 1400,
    height: 750,

    minWidth: 1400,
    minHeight: 750,

    autoHideMenuBar: true,

    frame: false,

    icon: path.join(__dirname, "../public/icon.png"),

    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }

  })

  if (isDev) {

    win.loadURL("http://localhost:3000")

  } else {

    win.loadFile(path.join(__dirname, "../out/index.html"))

  }

}

app.whenReady().then(createWindow)

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit()
  }
})

/* ===============================
   Window Controls
================================ */

ipcMain.on("minimize-window", () => {
  BrowserWindow.getFocusedWindow().minimize()
})

ipcMain.on("maximize-window", () => {

  const win = BrowserWindow.getFocusedWindow()

  if (win.isMaximized()) {
    win.unmaximize()
  } else {
    win.maximize()
  }

})

ipcMain.on("close-window", () => {
  BrowserWindow.getFocusedWindow().close()
})