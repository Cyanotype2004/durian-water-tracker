import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import wateringRoutes from './routes/wateringRoutes.js';

// โหลดค่าจากไฟล์ .env
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // ให้ Backend อ่านข้อมูลแบบ JSON ได้

// เชื่อมต่อ MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected Successfully!');
  } catch (error) {
    console.error('❌ MongoDB Connection Failed:', error.message);
    process.exit(1);
  }
};
connectDB();

app.use('/api/watering', wateringRoutes);

// สร้าง Endpoint ทดสอบ
app.get('/', (req, res) => {
  res.send('Durian Water Tracker API is running...');
});

// เริ่มรัน Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});