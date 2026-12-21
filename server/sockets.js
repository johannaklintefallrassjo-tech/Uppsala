const chatHistory = {};

function sockets(io, socket, data, staticData) {

  socket.on('getUILabels', function(lang) {
    socket.emit('uiLabels', staticData.getUILabels(lang));
  });

  socket.on('getKompassPrograms', function(lang){
    socket.emit('kompassPrograms', staticData.getProgramsForKompass(lang));
  });
  
  //realtidschat 
  socket.on('joinChat',({room, name, role}) => {
  socket.join(room);
  if (!chatHistory[room]) {
    chatHistory[room] = [];
  }
  socket.emit('chatHistory', chatHistory[room]);
  
  io.to(room).emit('newChatMessage', {
    id: Date.now(),
    system: true,
    text: `${name} (${role}) anslöt till chatten.`
  });
});

socket.on('sendChatMessage', ({room, name, role, text}) => {
  const message = {
    id: Date.now(),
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