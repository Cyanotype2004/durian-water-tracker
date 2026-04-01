import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import WateringLog from './pages/WateringLog';
import Report from './pages/Report';
import { Container, Row, Col } from 'react-bootstrap';

function App() {
  return (
    <Router>
      <Container fluid className="p-0">
        <Row className="g-0">
          {/* ส่วน Sidebar ขนาด 2 คอลัมน์ (Responsive: ซ่อนในมือถือ โชว์ในจอใหญ่) */}
          <Col md={2} className="d-none d-md-block">
            <Sidebar />
          </Col>

          {/* ส่วน Content พื้นที่หลัก ขนาด 10 คอลัมน์ */}
          <Col md={10} sm={12} className="content-area">
            <Routes>
              <Route path="/" element={<WateringLog />} />
              <Route path="/report" element={<Report />} />
            </Routes>
          </Col>
        </Row>
      </Container>
    </Router>
  );
}

export default App;