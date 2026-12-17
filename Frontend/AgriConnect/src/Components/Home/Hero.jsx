import { Link } from "react-router-dom";
import { FaTractor, FaUsers } from "react-icons/fa";

const Hero = () => {
  return (
    <section className="hero-section py-5">
      <div className="container py-lg-5">
        <div className="row align-items-center g-5">

          {/* Left Content */}
          <div className="col-lg-6">

            <span className="badge bg-success-subtle text-success px-3 py-2 mb-3">
              🌱 Your Farming Partner
            </span>

            <h1 className="display-4 fw-bold text-dark mb-4">
              Agricultural Services,
              <span className="text-success"> Connected for You</span>
            </h1>

            <p className="lead text-secondary mb-4">
              Find reliable agricultural equipment and skilled workers
              for all your farming needs — easily and conveniently.
            </p>

            {/* Buttons */}
            <div className="d-flex flex-column flex-sm-row gap-3">

              <Link
                to="/equipment"
                className="btn btn-success btn-lg px-4 py-3"
              >
                <FaTractor className="me-2" />
                Find Equipment
              </Link>

              <Link
                to="/labour"
                className="btn btn-outline-success btn-lg px-4 py-3"
              >
                <FaUsers className="me-2" />
                Find Labour
              </Link>

            </div>

          </div>

          {/* Right Image */}
          <div className="col-lg-6">

            <div className="hero-image-wrapper">
              <img
                src="/images/hero-farm.jpg"
                alt="Agricultural field"
                className="img-fluid w-100 hero-image"
              />

              {/* Floating Card */}
              <div className="hero-floating-card bg-white shadow">
                <div className="d-flex align-items-center gap-3">
                  <div className="hero-icon">
                    🌾
                  </div>

                  <div>
                    <h6 className="mb-1 fw-bold">
                      Farming Made Easier
                    </h6>
                    <small className="text-secondary">
                      Equipment & Labour Services
                    </small>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;