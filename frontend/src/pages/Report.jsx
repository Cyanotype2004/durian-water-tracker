import { useState, useEffect } from 'react';
import { Card, Form, Row, Col, Badge } from 'react-bootstrap';
import axios from 'axios';
import dayjs from 'dayjs';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { FaChartBar, FaCalendarAlt, FaTint, FaTrophy } from 'react-icons/fa'; // 📌 เพิ่มไอคอน
import { motion } from 'framer-motion';


ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function Report() {
  const [records, setRecords] = useState([]);
  const [filter, setFilter] = useState('week');
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  
  // 📌 State สำหรับเก็บค่าสรุป (Summary)
  const [summary, setSummary] = useState({ totalPeriodDuration: 0, peakLabel: '-', peakValue: 0 });

  const API_URL = 'https://durian-water-tracker.onrender.com/api/watering';

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const response = await axios.get(API_URL);
        setRecords(response.data);
      } catch (error) {
        console.error('Error fetching records:', error);
      }
    };
    fetchRecords();
  }, []);

  useEffect(() => {
    processChartData();
  }, [records, filter]);

  const processChartData = () => {
    let labels = [];
    let dataMap = {};

    if (filter === 'week') {
      for (let i = 6; i >= 0; i--) {
        const d = dayjs().subtract(i, 'day').format('DD/MM');
        labels.push(d);
        dataMap[d] = 0;
      }
      records.forEach((r) => {
        const d = dayjs(r.date).format('DD/MM');
        if (dataMap[d] !== undefined) dataMap[d] += r.duration;
      });
    } else if (filter === 'month') {
      const daysInMonth = dayjs().daysInMonth();
      for (let i = 1; i <= daysInMonth; i++) {
        const d = dayjs().date(i).format('DD/MM');
        labels.push(d);
        dataMap[d] = 0;
      }
      records.forEach((r) => {
        if (dayjs(r.date).isSame(dayjs(), 'month')) {
          const d = dayjs(r.date).format('DD/MM');
          if (dataMap[d] !== undefined) dataMap[d] += r.duration;
        }
      });
    } else if (filter === 'year') {
      const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      labels = months;
      labels.forEach((m) => (dataMap[m] = 0));
      records.forEach((r) => {
        if (dayjs(r.date).isSame(dayjs(), 'year')) {
          const m = dayjs(r.date).month();
          dataMap[months[m]] += r.duration;
        }
      });
    }

    const dataValues = labels.map((l) => dataMap[l]);
    
    // 📌 คำนวณสรุปข้อมูล (Summary)
    const totalDuration = dataValues.reduce((sum, val) => sum + val, 0);
    const maxVal = Math.max(...dataValues);
    const maxIndex = dataValues.indexOf(maxVal);
    const peakLabel = maxVal > 0 ? labels[maxIndex] : '-';

    setSummary({
      totalPeriodDuration: totalDuration,
      peakLabel: peakLabel,
      peakValue: maxVal
    });

    setChartData({
      labels,
      datasets: [
        {
          label: 'ระยะเวลาการให้น้ำ (นาที)',
          data: dataValues,
          backgroundColor: 'rgba(104, 130, 109, 0.85)', // 📌 สีเขียวโปร่งแสงนิดๆ ให้ดูโมเดิร์น
          borderColor: '#4a5d4e',
          borderWidth: 1,
          borderRadius: 6, // 📌 ทำมุมโค้งให้แท่งกราฟ
          hoverBackgroundColor: '#4a5d4e',
        },
      ],
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <h2 className="mb-4 fw-bold" style={{ color: '#4a5d4e' }}>
        <FaChartBar className="me-2 mb-1" />
        Watering Summary Report
      </h2>

      {/* 📌 ส่วนตัวกรอง (Filter) */}
      <Card className="shadow-sm mb-4 border-0" style={{ borderRadius: '15px', backgroundColor: '#fff' }}>
        <Card.Body>
          <Row className="align-items-center">
            <Col md={4}>
              <Form.Group className="d-flex align-items-center">
                <div className="me-3 p-3 rounded-circle text-white shadow-sm" style={{ backgroundColor: '#68826d' }}>
                  <FaCalendarAlt size={24} />
                </div>
                <div className="flex-grow-1">
                  <Form.Label className="fw-bold mb-1" style={{ color: '#4a5d4e' }}>เลือกช่วงเวลา</Form.Label>
                  <Form.Select 
                    value={filter} 
                    onChange={(e) => setFilter(e.target.value)}
                    className="rounded-pill shadow-sm border-0 bg-light"
                  >
                    <option value="week">ย้อนหลัง 7 วัน (รายสัปดาห์)</option>
                    <option value="month">เดือนปัจจุบัน (รายเดือน)</option>
                    <option value="year">ปีปัจจุบัน (รายปี)</option>
                  </Form.Select>
                </div>
              </Form.Group>
            </Col>
            
            {/* 📌 การ์ดสรุปข้อมูลด้านขวา */}
            <Col md={4} className="mt-3 mt-md-0 border-start text-center">
              <p className="text-muted mb-1">รวมเวลาให้น้ำช่วงนี้</p>
              <h3 className="fw-bold text-success mb-0">
                <FaTint className="me-2 mb-1" />
                {summary.totalPeriodDuration} <span className="fs-6 fw-normal text-muted">นาที</span>
              </h3>
            </Col>
            <Col md={4} className="mt-3 mt-md-0 border-start text-center">
              <p className="text-muted mb-1">ช่วงที่ให้น้ำเยอะที่สุด</p>
              <h4 className="fw-bold mb-0" style={{ color: '#e67e22' }}>
                <FaTrophy className="me-2 mb-1 text-warning" />
                {summary.peakLabel} 
                {summary.peakValue > 0 && <Badge bg="secondary" className="ms-2">{summary.peakValue} นาที</Badge>}
              </h4>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* 📌 ส่วนแสดงกราฟ */}
      <Card className="shadow-sm border-0" style={{ borderRadius: '15px' }}>
        <Card.Body className="p-4">
          <div style={{ height: '400px' }}>
            <Bar
              data={chartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'top', labels: { font: { family: "'Segoe UI', sans-serif" } } },
                  title: { display: false }, // ซ่อน Title เดิมเพราะเราแต่งหัวข้อไว้ข้างบนแล้ว
                  tooltip: {
                    backgroundColor: 'rgba(74, 93, 78, 0.9)', // เปลี่ยนสี Tooltip
                    titleFont: { size: 14 },
                    bodyFont: { size: 14 },
                    padding: 10,
                    cornerRadius: 8,
                  }
                },
                scales: {
                  x: { grid: { display: false } }, // 📌 ซ่อนเส้นตารางแนวตั้งให้ดูคลีน
                  y: { 
                    beginAtZero: true, 
                    title: { display: true, text: 'ระยะเวลา (นาที)', color: '#666' },
                    grid: { color: '#f0f0f0' } // ทำให้เส้นตารางแนวนอนจางลง
                  },
                },
              }}
            />
          </div>
        </Card.Body>
      </Card>
    </motion.div>
  );
}

export default Report;