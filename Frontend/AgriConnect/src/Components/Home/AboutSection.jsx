import { Link } from "react-router-dom";
import {
  FaCheckCircle,
  FaTractor,
  FaUsers,
  FaHandshake,
} from "react-icons/fa";

const AboutSection = () => {
  return (
    <section className="about-section py-5">
      <div className="container py-lg-5">
        <div className="row align-items-center g-5">

          {/* Image */}
          <div className="col-lg-6">
            <div className="about-image-wrapper">
              <img
                src="/images/about-farm.jpg"
                alt="Agricultural field"
                className="img-fluid about-image"
              />

              <div className="about-experience-card">
                <FaHandshake />
                <div>
                  <strong>One Platform</strong>
                  <small>For Farming Services</small>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="col-lg-6">

            <span className="section-tag">
              ABOUT AGRICONNECT
            </span>

            <h2 className="section-title mt-3">
              Connecting Farmers With
              <span className="text-success"> Better Services</span>
            </h2>

            <p className="text-secondary mt-3">
              AgriConnect is a digital platform designed to make it
              easier for farmers to find agricultural equipment and
              skilled workers for their farming needs.
            </p>

            <p className="text-secondary">
              Our platform brings farmers and service providers
              together, making agricultural services easier to discover,
              request and manage.
            </p>

            {/* Features */}
            <div className="row g-3 mt-3">

              <div className="col-sm-6">
                <div className="about-feature">
                  <FaTractor />
                  <span>Equipment Services</span>
                </div>
              </div>

              <div className="col-sm-6">
                <div className="about-feature">
                  <FaUsers />
                  <span>Skilled Labour</span>
                </div>
              </div>

              <div className="col-sm-6">
                <div className="about-feature">
                  <FaCheckCircle />
                  <span>Easy Requests</span>
                </div>
              </div>

              <div className="col-sm-6">
                <div className="about-feature">
                  <FaHandshake />
                  <span>Local Providers</span>
                </div>
              </div>

            </div>

            <Link
              to="/about"
              className="btn btn-success px-4 py-2 mt-4"
            >
              Learn More
            </Link>

          </div>

        </div>
      </div>
    </section>
  );
};

export default AboutSection;