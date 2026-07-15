// server/index.js
const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const cors = require('cors')
const fs = require('fs')
const path = require('path')

const app = express()
app.use(cors())
app.use(express.json())

const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: '*' },
})

const PORT = process.env.PORT || 4000
// 간단한 메모리 저장(서버 재시작시 초기화). 원하면 파일에 저장하도록 확장 가능.
const COMMENTS = {} // { postId: [comment, ...] }

io.on('connection', (socket) => {
  console.log('socket connected', socket.id)

  socket.on('join', (postId) => {
    socket.join(postId)
    const list = COMMENTS[postId] || []
    socket.emit('comments', list)
  })

  socket.on('new-comment', (payload) => {
    // payload: { postId, comment: { id, author, content, createdAt } }
    try {
      const { postId, comment } = payload
      if (!COMMENTS[postId]) COMMENTS[postId] = []
      COMMENTS[postId].push(comment)

      // broadcast to room
      io.to(postId).emit('comment-added', comment)
    } catch (err) {
      console.error('new-comment error', err)
    }
  })

  socket.on('disconnect', () => {
    // noop
  })
})

// optional: HTTP endpoint to fetch comments
app.get('/comments/:postId', (req, res) => {
  const postId = req.params.postId
  res.json(COMMENTS[postId] || [])
})

server.listen(PORT, () => {
  console.log(`Realtime comment server listening on ${PORT}`)
})