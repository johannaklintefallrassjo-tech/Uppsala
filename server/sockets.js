import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const chatHistory = {};
const activeChats = {};

function sockets(io, socket, data, staticData) {

  socket.on('getUILabels', function(lang) {
    socket.emit('uiLabels', staticData.getUILabels(lang));
  });

  socket.on('saveProgram', ({ code, sv, en }) => {
    const svPath = path.join(__dirname, 'data', 'program_names_sv.json')
    const enPath = path.join(__dirname, 'data', 'program_names_en.json')

    const svData = JSON.parse(fs.readFileSync(svPath, 'utf-8'))
    const enData = JSON.parse(fs.readFileSync(enPath, 'utf-8'))

    svData[code] = Array.isArray(svData[code]) ? [sv] : sv
    enData[code] = Array.isArray(enData[code]) ? [en] : en

    fs.writeFileSync(svPath, JSON.stringify(svData, null, 2), 'utf-8')
    fs.writeFileSync(enPath, JSON.stringify(enData, null, 2), 'utf-8')

    socket.emit('saved', `Sparade ${code}!`)
  })
  // Spara manuella vikter för ett program i Valkompass
  socket.on('saveWeight', ({ id, name, weights }) => {
    staticData.saveWeightOverride(id, weights)
    socket.emit('saved', `Sparade vikter för ${name}!`)
  })

  // Spara en översättning (sv + en)
  socket.on('saveTranslation', ({ key, sv, en }) => {
    const filePath = path.join(__dirname, '..', 'src', 'data', 'translations.json')
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'))

    data.sv[key] = sv
    data.en[key] = en

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')
    socket.emit('saved', `Sparade "${key}"!`)
  })


  socket.on('getKompassPrograms', function(lang){
    socket.emit('kompassPrograms', staticData.getProgramsForKompass(lang));
  });

  socket.on('getActiveChats', () => {
  socket.emit('activeChatsList', Object.values(activeChats));
  });

  socket.on('joinChat',({room, category, name, role}) => {
  socket.join(room);
  if (!chatHistory[room]) {
    chatHistory[room] = [];
  }

  if (role === 'Blivande student' && !activeChats[room]){
    activeChats[room] = {
      room, 
      category: category || 'Lärare',
      studentName: name
    };
    io.emit('activeChatsList', Object.values(activeChats));
  }
  socket.emit('chatHistory', chatHistory[room]);
  
  io.to(room).emit('newChatMessage', {
    id: Date.now(),
    room,
    system: true,
    name,
    role
  });
});

socket.on('sendChatMessage', ({room, name, role, text}) => {
  const message = {
    id: Date.now(),
    room,
    name,
    role,
    text,
    time: new Date().toLocaleTimeString('sv-SE', {
      hour: '2-digit',
      minute: '2-digit'
    })
  };

  if (!chatHistory[room]) {
    chatHistory[room] = [];
  }
  chatHistory[room].push(message);
  io.to(room).emit('newChatMessage', message);
});
  
}
export { sockets };