import mongoose from 'mongoose';

const wateringSchema = new mongoose.Schema({
  date: { 
    type: Date, 
    required: true // วันและเวลาที่ให้น้ำ
  },
  duration: { 
    type: Number, 
    required: true // ระยะเวลาที่ให้น้ำ (นาที)
  },
  zone: { 
    type: String, 
    required: true // โซนในสวนทุเรียน (เช่น โซน A, โซน B)
  },
  notes: { 
    type: String // หมายเหตุเพิ่มเติม (เว้นว่างได้)
  }
}, { timestamps: true }); // timestamps จะช่วยเก็บ createdAt และ updatedAt ให้อัตโนมัติ

export default mongoose.model('Watering', wateringSchema);