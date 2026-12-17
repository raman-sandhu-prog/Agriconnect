import {
  FaTractor,
  FaSeedling,
  FaSprayCan,
  FaUsers
} from "react-icons/fa";
import { MdAgriculture } from "react-icons/md";

import ServiceCard from "./ServicesCard";

const PopularServices = () => {
  const services = [
    {
      icon: <FaTractor />,
      title: "Tractor Rental",
      description:
        "Rent reliable tractors for ploughing, cultivation and other farm activities.",
      link: "/equipment/tractor",
    },
    {
      icon: <MdAgriculture />,
      title: "Harvester Rental",
      description:
        "Find harvesters for efficient and timely crop harvesting from local providers.",
      link: "/equipment/harvester",
    },
    {
      icon: <MdAgriculture />,
      title: "Rotavator Rental",
      description:
        "Get rotavators for soil preparation and efficient field cultivation.",
      link: "/equipment/rotavator",
    },
    {
      icon: <FaSeedling />,
      title: "Cultivator Rental",
      description:
        "Find cultivators suitable for preparing your fields before sowing.",
      link: "/equipment/cultivator",
    },
    {
      icon: <FaSprayCan />,
      title: "Sprayer Rental",
      description:
        "Find agricultural sprayers for crop protection and farm maintenance.",
      link: "/equipment/sprayer",
    },
    {
      icon: <FaUsers />,
      title: "Farm Labour",
      description:
        "Connect with skilled agricultural workers for different farming activities.",
      link: "/labour",
    },
  ];

  return (
    <section className="popular-services py-5">
      <div className="container py-lg-4">

        {/* Section Heading */}
        <div className="text-center mb-5">

          <span className="section-tag">
            OUR SERVICES
          </span>

          <h2 className="section-title mt-3">
            Popular Services
          </h2>

          <p className="section-description mx-auto">
            Find the agricultural equipment and skilled workers
            you need for your farm, all in one place.
          </p>

        </div>

        {/* Services */}
        <div className="row g-4">

          {services.map((service, index) => (
            <ServiceCard
              key={index}
              icon={service.icon}
              title={service.title}
              description={service.description}
              link={service.link}
            />
          ))}

        </div>

      </div>
    </section>
  );
};

export default PopularServices;