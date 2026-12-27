// server.js
require('dotenv').config();
require('fs').mkdirSync(require('path').join(__dirname,'uploads'), {recursive:true});
if (!process.env.JWT_SECRET) process.env.JWT_SECRET = require('node:crypto').randomBytes(36).toString('hex');
const express = require('express');
const http = require('http');
const path = require('path');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
// const xss = require('xss-clean');
const { Server } = require('socket.io');

const reportsRouter = require('./routes/reports');
const authRouter = require('./routes/auth');

const globalCommentsRoute = require('./routes/globalComments');
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173' }
});

// middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet());
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  res.set("Surrogate-Control", "no-store");
  next();
});

// app.use(xss());
app.use(morgan('dev'));

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173', 
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], 
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use('/uploads', helmet.crossOriginResourcePolicy({policy:'cross-origin'}), express.static(path.join(__dirname, 'uploads')));

const limiter = rateLimit({ windowMs: 1 * 60 * 1000, max: 100 });
app.use(limiter);

// attach io to app so routes can emit
app.set('io', io);

// routes
app.use('/api/auth', authRouter);

app.use('/api/reports', reportsRouter);
app.use('/api/global-comments', globalCommentsRoute);

app.get('/api/health', (req,res)=>res.json({status:'ready'}));
if (require.main === module) {
  const port = Number(process.env.PORT || 4000);
  mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/urban_report')
    .then(()=> server.listen(port,'127.0.0.1',()=>console.log('Urban Report API on port',port)))
    .catch(()=> { console.error('Start MongoDB or check MONGO_URI.'); process.exitCode=1; });
}
module.exports={app,server,io};
