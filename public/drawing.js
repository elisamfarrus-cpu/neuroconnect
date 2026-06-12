let drawingCanvas, drawingCtx, isDrawing = false
let drawingHistory = []
let drawingReceiverId = null
let currentDrawingStroke = []

function openDrawing(receiverId) {
  drawingReceiverId = receiverId
  document.getElementById('drawing-modal').classList.remove('hidden')

  drawingCanvas = document.getElementById('draw-canvas')
  drawingCtx = drawingCanvas.getContext('2d')
  drawingCtx.strokeStyle = '#6C63FF'
  drawingCtx.lineWidth = 4
  drawingCtx.lineCap = 'round'
  drawingCtx.lineJoin = 'round'

  drawingCanvas.onmousedown = startDraw
  drawingCanvas.onmousemove = draw
  drawingCanvas.onmouseup = stopDraw
  drawingCanvas.onmouseleave = stopDraw
  drawingCanvas.ontouchstart = e => { e.preventDefault(); startDraw(e.touches[0]) }
  drawingCanvas.ontouchmove = e => { e.preventDefault(); draw(e.touches[0]) }
  drawingCanvas.ontouchend = stopDraw
}

function closeDrawing() {
  document.getElementById('drawing-modal').classList.add('hidden')
  drawingReceiverId = null
}

function getPos(e) {
  const rect = drawingCanvas.getBoundingClientRect()
  return { x: (e.clientX - rect.left) * (drawingCanvas.width / rect.width),
           y: (e.clientY - rect.top) * (drawingCanvas.height / rect.height) }
}

function startDraw(e) {
  isDrawing = true
  const pos = getPos(e)
  currentDrawingStroke = [pos]
  drawingCtx.beginPath()
  drawingCtx.moveTo(pos.x, pos.y)
}

function draw(e) {
  if (!isDrawing) return
  const pos = getPos(e)
  currentDrawingStroke.push(pos)
  drawingCtx.strokeStyle = document.getElementById('draw-color').value
  drawingCtx.lineWidth = document.getElementById('draw-size').value
  drawingCtx.lineTo(pos.x, pos.y)
  drawingCtx.stroke()
  drawingCtx.beginPath()
  drawingCtx.moveTo(pos.x, pos.y)
}

function stopDraw() {
  if (!isDrawing) return
  isDrawing = false
  drawingHistory.push([...currentDrawingStroke])
  currentDrawingStroke = []
  drawingCtx.beginPath()
}

function clearCanvas() {
  drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height)
  drawingHistory = []
}

function undoCanvas() {
  if (drawingHistory.length === 0) return
  drawingHistory.pop()
  redrawAll()
}

function redrawAll() {
  drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height)
  for (const stroke of drawingHistory) {
    if (stroke.length < 2) continue
    drawingCtx.beginPath()
    drawingCtx.strokeStyle = '#6C63FF'
    drawingCtx.lineWidth = 4
    drawingCtx.moveTo(stroke[0].x, stroke[0].y)
    for (let i = 1; i < stroke.length; i++) {
      drawingCtx.lineTo(stroke[i].x, stroke[i].y)
    }
    drawingCtx.stroke()
  }
}

async function sendDrawing() {
  if (!drawingReceiverId || drawingHistory.length === 0) return
  const dataUrl = drawingCanvas.toDataURL('image/png')
  try {
    await API.sendDrawing(drawingReceiverId, dataUrl)
    closeDrawing()
    if (typeof loadMessages === 'function') loadMessages(drawingReceiverId)
  } catch (e) {
    alert('Error al enviar dibujo: ' + e.message)
  }
}
