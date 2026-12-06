
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import helmet from 'helmet'
import papers from './routes/papers.route.js'
import auth from './routes/auth.route.js'
import users from './routes/users.route.js'
import { dataSource } from './data-source.js'
import { isAuthenticated } from './middleware/auth.middleware.js'
import dotenv from 'dotenv'
import { getUploadUrl } from './config/helpers.js'

dotenv.config()

const app = express()
const PORT = 4000;

// middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false,
  xFrameOptions: false
}))
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'DELETE', 'PUT', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json())
app.use(express.urlencoded({ extended: false }))
app.use(morgan('tiny'))
app.use(express.static('./uploads/'))
app.use(express.static('./assets'))

// routing
app.use('/papers', papers)
app.use('/auth', auth)
app.use('/users', users)

app.use('/404', (req, res, next) => {
  res.status(404).json({
    message: "The route you are looking for was not found"
  })
})

app.get('/', (req, res) => {
  res.status(200).json({
    message: "Welcome to the ExtraPolation bruh.",
    developer: "Obviously it is the Devman"
  })
})

app.post('/api/uploads/presign', getUploadUrl)

async function startServer() {
  try {
    await dataSource.initialize()
    console.log("Database was initialised!")
    app.listen(PORT, () => {
      console.log("Server is now listening on port", PORT)
    })
  } catch (err) {
    console.log("Unable to initialize data source: ", err)
  }
}

startServer()


