let drawingCanvas, drawingCtx, isDrawing = false
let drawingHistory = [], drawingReceiverId = null, currentDrawingStroke = []

function openDrawing(receiverId) {
  drawingReceiverId = receiverId
  const modal = new bootstrap.Modal(document.getElementById('drawing-modal'))
  modal.show()

  setTimeout(() => {
    drawingCanvas = document.getElementById('draw-canvas')
    drawingCanvas.width = drawingCanvas.offsetWidth
    drawingCanvas.height = 350
    drawingCtx = drawingCanvas.getContext('2d')
    drawingCtx.strokeStyle = '#6C63FF'
    drawingCtx.lineWidth = 4
    drawingCtx.lineCap = 'round'
    drawingCtx.lineJoin = 'round'
    drawingHistory = []
    currentDrawingStroke = []

    drawingCanvas.onmousedown = startDraw
    drawingCanvas.onmousemove = draw
    drawingCanvas.onmouseup = stopDraw
    drawingCanvas.onmouseleave = stopDraw
    drawingCanvas.ontouchstart = e => { e.preventDefault(); startDraw(e.touches[0]) }
    drawingCanvas.ontouchmove = e => { e.preventDefault(); draw(e.touches[0]) }
    drawingCanvas.ontouchend = stopDraw
  }, 300)
}

function closeDrawing() {
  bootstrap.Modal.getInstance(document.getElementById('drawing-modal'))?.hide()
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
  if (!drawingHistory.length) return
  drawingHistory.pop()
  drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height)
  for (const stroke of drawingHistory) {
    if (stroke.length < 2) continue
    drawingCtx.beginPath()
    drawingCtx.strokeStyle = document.getElementById('draw-color').value
    drawingCtx.lineWidth = document.getElementById('draw-size').value
    drawingCtx.moveTo(stroke[0].x, stroke[0].y)
    for (let i = 1; i < stroke.length; i++) drawingCtx.lineTo(stroke[i].x, stroke[i].y)
    drawingCtx.stroke()
  }
}

async function sendDrawing() {
  if (!drawingReceiverId || drawingHistory.length === 0) return
  try {
    await API.sendDrawing(drawingReceiverId, drawingCanvas.toDataURL('image/png'))
    closeDrawing()
    if (typeof loadMessages === 'function') loadMessages(drawingReceiverId)
  } catch(e) { alert('Error: '+e.message) }
}
