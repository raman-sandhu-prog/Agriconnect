import {
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
} from "react-icons/fa";

const ContactSection = () => {
  return (
    <section className="contact-section py-5">
      <div className="container py-lg-5">

        {/* Heading */}
        <div className="text-center mb-5">

          <span className="section-tag">
            GET IN TOUCH
          </span>

          <h2 className="section-title mt-3">
            We're Here to Help
          </h2>

          <p className="section-description mx-auto">
            Have a question about AgriConnect or our services?
            Send us a message and our team will get back to you.
          </p>

        </div>

        <div className="row g-4">

          {/* Contact Information */}
          <div className="col-lg-4">

            <div className="contact-info h-100">

              <h4 className="fw-bold mb-4">
                Contact Information
              </h4>

              <div className="contact-item">
                <div className="contact-icon">
                  <FaMapMarkerAlt />
                </div>

                <div>
                  <h6>Location</h6>
                  <p>India</p>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">
                  <FaPhoneAlt />
                </div>

                <div>
                  <h6>Phone</h6>
                  <p>+91 XXXXX XXXXX</p>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">
                  <FaEnvelope />
                </div>

                <div>
                  <h6>Email</h6>
                  <p>support@agriconnect.com</p>
                </div>
              </div>

            </div>

          </div>

          {/* Contact Form */}
          <div className="col-lg-8">

            <div className="contact-form">

              <form>

                <div className="row g-3">

                  <div className="col-md-6">
                    <label className="form-label">
                      Your Name
                    </label>

                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter your name"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      Email Address
                    </label>

                    <input
                      type="email"
                      className="form-control"
                      placeholder="Enter your email"
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">
                      Subject
                    </label>

                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter subject"
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">
                      Message
                    </label>

                    <textarea
                      className="form-control"
                      rows="5"
                      placeholder="Write your message..."
                    ></textarea>
                  </div>

                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-success px-4 py-2"
                    >
                      Send Message
                    </button>
                  </div>

                </div>

              </form>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
};

export default ContactSection;