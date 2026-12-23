const {app,BrowserWindow,ipcMain,shell}=require("electron");
const path=require("path");
const {Client}=require("minecraft-launcher-core");
let win;
const client=new Client();
function createWindow(){
 win=new BrowserWindow({width:1180,height:760,minWidth:900,minHeight:620,backgroundColor:"#080d16",title:"RSKP Client",webPreferences:{preload:path.join(__dirname,"preload.js"),contextIsolation:true,nodeIntegration:false}});
 win.loadFile("index.html");
}
app.whenReady().then(createWindow);
app.on("window-all-closed",()=>{if(process.platform!=="darwin")app.quit();});
ipcMain.handle("official-download",async()=>{await shell.openExternal("https://www.minecraft.net/download");return "Official Minecraft download page opened.";});
ipcMain.handle("launch-java",async(_e,s)=>{
 if(!s?.auth?.access_token||!s.auth.uuid||!s.auth.name)return "Microsoft authentication is not connected yet. Sign in using the official Minecraft Launcher. Cracked/offline login is not supported.";
 try{
  const opts={authorization:s.auth,root:path.join(app.getPath("userData"),"minecraft"),version:{number:s.version,type:"release"},memory:{min:"2G",max:s.ram+"G"}};
  client.on("debug",x=>win?.webContents.send("log",String(x)));client.on("data",x=>win?.webContents.send("log",String(x)));
  await client.launch(opts);return "Minecraft launch started.";
 }catch(e){return "Launch error: "+e.message;}
});