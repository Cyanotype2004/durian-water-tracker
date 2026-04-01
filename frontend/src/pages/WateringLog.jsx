import { useState, useEffect } from 'react';
import { Form, Button, Table, Card, Row, Col, Badge } from 'react-bootstrap';
import axios from 'axios';
import dayjs from 'dayjs';
import Swal from 'sweetalert2'; // 📌 นำเข้า SweetAlert2
import { FaTint, FaLeaf, FaClock, FaEdit, FaTrash } from 'react-icons/fa'; // 📌 เพิ่มไอคอน
import { motion } from 'framer-motion';

function WateringLog() {
  const [records, setRecords] = useState([]);
  const [formData, setFormData] = useState({ date: '', duration: '', zone: 'โซน A', notes: '' });
  const [editId, setEditId] = useState(null);

  const API_URL = 'https://durian-water-tracker.onrender.com/api/watering';
  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const response = await axios.get(API_URL);
      setRecords(response.data);
    } catch (error) {
      console.error('Error fetching records:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await axios.put(`${API_URL}/${editId}`, formData);
        setEditId(null);
        // 📌 Popup แจ้งเตือนเมื่ออัปเดตสำเร็จ
        Swal.fire({ icon: 'success', title: 'อัปเดตข้อมูลสำเร็จ!', showConfirmButton: false, timer: 1500 });
      } else {
        await axios.post(API_URL, formData);
        // 📌 Popup แจ้งเตือนเมื่อบันทึกสำเร็จ
        Swal.fire({ icon: 'success', title: 'บันทึกการให้น้ำสำเร็จ!', showConfirmButton: false, timer: 1500 });
      }
      setFormData({ date: '', duration: '', zone: 'โซน A', notes: '' });
      fetchRecords();
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด!', text: 'ไม่สามารถบันทึกข้อมูลได้' });
    }
  };

  const handleEdit = (record) => {
    setFormData({
      date: dayjs(record.date).format('YYYY-MM-DDTHH:mm'),
      duration: record.duration,
      zone: record.zone,
      notes: record.notes
    });
    setEditId(record._id);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // 📌 เลื่อนหน้าจอขึ้นไปที่ฟอร์มอัตโนมัติ
  };

  const handleDelete = async (id) => {
    // 📌 ใช้ SweetAlert2 แทน window.confirm ดั้งเดิม
    const result = await Swal.fire({
      title: 'ยืนยันการลบ?',
      text: "ข้อมูลนี้จะถูกลบและไม่สามารถกู้คืนได้!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#4a5d4e',
      confirmButtonText: 'ใช่, ลบเลย!',
      cancelButtonText: 'ยกเลิก'
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        fetchRecords();
        Swal.fire({ icon: 'success', title: 'ลบเรียบร้อย!', showConfirmButton: false, timer: 1500 });
      } catch (error) {
        console.error('Error deleting record:', error);
      }
    }
  };

  // 📌 คำนวณข้อมูลสำหรับ Widget ด้านบน
  const totalWatering = records.length;
  const totalDuration = records.reduce((sum, record) => sum + record.duration, 0);
  const latestZone = records.length > 0 ? records[0].zone : '-';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <h2 className="mb-4 fw-bold" style={{ color: '#4a5d4e' }}>Watering record</h2>

      {/* 📌 ส่วน Dashboard Widgets (เพิ่มลูกเล่นให้ดูโปรขึ้น) */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="shadow-sm border-0 text-white" style={{ backgroundColor: '#68826d', borderRadius: '15px' }}>
            <Card.Body className="d-flex align-items-center">
              <FaTint size={40} className="me-3 opacity-75" />
              <div>
                <h6 className="mb-0">จำนวนครั้งที่ให้น้ำทั้งหมด</h6>
                <h3 className="fw-bold mb-0">{totalWatering} <span className="fs-6 fw-normal">ครั้ง</span></h3>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm border-0 text-white" style={{ backgroundColor: '#8a9a86', borderRadius: '15px' }}>
            <Card.Body className="d-flex align-items-center">
              <FaClock size={40} className="me-3 opacity-75" />
              <div>
                <h6 className="mb-0">เวลาให้น้ำรวมทั้งหมด</h6>
                <h3 className="fw-bold mb-0">{totalDuration} <span className="fs-6 fw-normal">นาที</span></h3>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm border-0 text-white" style={{ backgroundColor: '#a3b19b', borderRadius: '15px' }}>
            <Card.Body className="d-flex align-items-center">
              <FaLeaf size={40} className="me-3 opacity-75" />
              <div>
                <h6 className="mb-0">โซนที่ให้น้ำล่าสุด</h6>
                <h3 className="fw-bold mb-0">{latestZone}</h3>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* ส่วนฟอร์มกรอกข้อมูล */}
      <Card className="mb-4 shadow-sm border-0" style={{ borderRadius: '15px', borderLeft: '6px solid #4a5d4e' }}>
        <Card.Body className="p-4">
          <h5 className="mb-3 fw-bold" style={{ color: '#4a5d4e' }}>
            {editId ? 'แก้ไขข้อมูลการให้น้ำ' : 'เพิ่มข้อมูลการให้น้ำใหม่'}
          </h5>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={3} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">วันและเวลา</Form.Label>
                  <Form.Control type="datetime-local" name="date" value={formData.date} onChange={handleChange} required className="rounded-3" />
                </Form.Group>
              </Col>
              <Col md={3} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">ระยะเวลา (นาที)</Form.Label>
                  <Form.Control type="number" name="duration" value={formData.duration} onChange={handleChange} placeholder="เช่น 30" required min="1" className="rounded-3" />
                </Form.Group>
              </Col>
              <Col md={3} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">โซน</Form.Label>
                  <Form.Select name="zone" value={formData.zone} onChange={handleChange} className="rounded-3">
                    <option value="โซน A">โซน A</option>
                    <option value="โซน B">โซน B</option>
                    <option value="โซน C">โซน C</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">หมายเหตุ</Form.Label>
                  <Form.Control type="text" name="notes" value={formData.notes} onChange={handleChange} placeholder="ใส่หมายเหตุ (ถ้ามี)" className="rounded-3" />
                </Form.Group>
              </Col>
            </Row>
            <div className="mt-2">
              <Button variant="success" type="submit" className="px-4 py-2 rounded-pill shadow-sm" style={{ backgroundColor: '#4a5d4e', border: 'none' }}>
                {editId ? 'อัปเดตข้อมูล' : 'บันทึกข้อมูล'}
              </Button>
              {editId && (
                <Button variant="light" className="ms-2 px-4 py-2 rounded-pill shadow-sm" onClick={() => { setEditId(null); setFormData({ date: '', duration: '', zone: 'โซน A', notes: '' }); }}>
                  ยกเลิก
                </Button>
              )}
            </div>
          </Form>
        </Card.Body>
      </Card>

      {/* ส่วนตารางแสดงข้อมูล */}
      <Card className="shadow-sm border-0" style={{ borderRadius: '15px' }}>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="align-middle mb-0">
              <thead style={{ backgroundColor: '#f8f9fa' }}>
                <tr>
                  <th className="py-3 px-4 border-0">วัน-เวลา</th>
                  <th className="py-3 border-0">โซน</th>
                  <th className="py-3 border-0">ระยะเวลา</th>
                  <th className="py-3 border-0">หมายเหตุ</th>
                  <th className="py-3 px-4 border-0 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {records.length > 0 ? (
                  records.map((record) => (
                    <tr key={record._id}>
                      <td className="px-4">{dayjs(record.date).format('DD/MM/YYYY HH:mm')} น.</td>
                      <td>
                        <Badge bg={record.zone === 'โซน A' ? 'success' : record.zone === 'โซน B' ? 'warning' : 'info'} className="px-3 py-2 rounded-pill">
                          {record.zone}
                        </Badge>
                      </td>
                      <td>{record.duration} นาที</td>
                      <td className="text-muted">{record.notes || '-'}</td>
                      <td className="px-4 text-center">
                        <Button variant="outline-primary" size="sm" className="me-2 rounded-circle" onClick={() => handleEdit(record)} title="แก้ไข">
                          <FaEdit />
                        </Button>
                        <Button variant="outline-danger" size="sm" className="rounded-circle" onClick={() => handleDelete(record._id)} title="ลบ">
                          <FaTrash />
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-5 text-muted">
                      <FaTint size={40} className="mb-3 opacity-25" d-block mx-auto />
                      <p>ยังไม่มีข้อมูลการให้น้ำ เริ่มบันทึกข้อมูลแรกของคุณได้เลย!</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
    </motion.div>
  );
}

export default WateringLog;