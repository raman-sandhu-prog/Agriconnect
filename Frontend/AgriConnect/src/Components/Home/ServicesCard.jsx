import { Link } from "react-router-dom";

const ServiceCard = ({ icon, title, description, link }) => {
  return (
    <div className="col-12 col-sm-6 col-lg-4">
      <div className="service-card h-100">

        {/* Icon */}
        <div className="service-icon">
          {icon}
        </div>

        {/* Content */}
        <div className="service-content">
          <h5>{title}</h5>

          <p>{description}</p>

          <Link to={link} className="service-link">
            Explore Service
            <span>→</span>
          </Link>
        </div>

      </div>
    </div>
  );
};

export default ServiceCard;