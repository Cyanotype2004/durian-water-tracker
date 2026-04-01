import express from 'express';
import Watering from '../models/Watering.js';

const router = express.Router();

// 1. CREATE: บันทึกการให้น้ำใหม่ (Insert)
router.post('/', async (req, res) => {
  try {
    const newRecord = new Watering(req.body);
    const savedRecord = await newRecord.save();
    res.status(201).json(savedRecord);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. READ: ดึงข้อมูลประวัติการให้น้ำทั้งหมด (Query)
router.get('/', async (req, res) => {
  try {
    // ดึงข้อมูลและเรียงจากล่าสุด (date: -1) ไปเก่าสุด
    const records = await Watering.find().sort({ date: -1 }); 
    res.status(200).json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3. UPDATE: แก้ไขข้อมูลการให้น้ำ
router.put('/:id', async (req, res) => {
  try {
    const updatedRecord = await Watering.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true } // ให้ส่งข้อมูลตัวที่อัปเดตแล้วกลับมา
    );
    res.status(200).json(updatedRecord);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 4. DELETE: ลบข้อมูลการให้น้ำ
router.delete('/:id', async (req, res) => {
  try {
    await Watering.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'ลบข้อมูลสำเร็จเรียบร้อย' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;