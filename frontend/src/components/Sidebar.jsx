import { Link, useLocation } from 'react-router-dom';
import { FaWater, FaChartBar } from 'react-icons/fa';

function Sidebar() {
  const location = useLocation();

  return (
    <div className="sidebar pt-4">
      <h4 className="text-center mb-4 text-white">🌳 Durian orchard system</h4>
      <nav>
        <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
          <FaWater className="me-2" /> Watering record
        </Link>
        <Link to="/report" className={location.pathname === '/report' ? 'active' : ''}>
          <FaChartBar className="me-2" /> Summary Report
        </Link>
      </nav>
    </div>
  );
}

export default Sidebar;