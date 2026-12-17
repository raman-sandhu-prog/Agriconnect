
const chatWithAssistant = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a farming question.",
      });
    }

    if (message.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Your question must be less than 1000 characters.",
      });
    }

    const question = message
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();

    let category = "general";
    let reply = "";
    let suggestions = [];

    // 1. Greetings
    if (
      /\b(hi|hello|hey|namaste|namaskar)\b/.test(question) ||
      question.includes("नमस्ते") ||
      question.includes("नमस्कार")
    ) {
      category = "greeting";
      reply =
        "Namaste! 🌱 Welcome to AgriConnect Agriculture Assistant. I can help with general crop care, irrigation, soil health, pest management, and finding agricultural services.";
      suggestions = [
        "How should I care for wheat?",
        "How can I improve soil health?",
        "How do I find a tractor?",
      ];
    }

    // 2. AgriConnect services
    else if (
      /\b(agriconnect|tractor|harvester|cultivator|equipment|machinery|rent|rental|labour|labor|worker|provider|service|booking)\b/.test(
        question
      ) ||
      question.includes("मशीन") ||
      question.includes("ट्रैक्टर") ||
      question.includes("मजदूर")
    ) {
      category = "services";
      reply =
        "You can use AgriConnect to find agricultural equipment and labour services. Open the Farmer Dashboard, browse available services, select a suitable provider, and submit a booking request. Check the listed price, location, and availability before booking.";
      suggestions = [
        "How do I book a service?",
        "How do I find available equipment?",
        "How can I check my booking status?",
      ];
    }

    // 3. Wheat
    else if (
      /\b(wheat|gehun|gehu)\b/.test(question) ||
      question.includes("गेहूं") ||
      question.includes("गेहूँ")
    ) {
      category = "wheat";
      reply =
        "🌾 Wheat care tips:\n\n1. Use a variety suited to your region and sowing season.\n2. Prepare a well-drained seedbed and use healthy, certified seed.\n3. Irrigate according to soil moisture and the crop's growth stage; avoid waterlogging.\n4. Monitor weeds, rust, aphids, and other pests regularly.\n5. Base fertilizer decisions on soil testing and local agricultural recommendations.\n\nFor region-specific sowing dates and irrigation schedules, consult your local Krishi Vigyan Kendra (KVK) or agriculture department.";
      suggestions = [
        "How can I improve soil health?",
        "How should I manage crop pests?",
        "How do I find a tractor?",
      ];
    }

    // 4. Rice / paddy
    else if (
      /\b(rice|paddy|dhan|dhaan)\b/.test(question) ||
      question.includes("धान") ||
      question.includes("चावल")
    ) {
      category = "rice";
      reply =
        "🌾 Rice and paddy care tips:\n\n1. Choose a variety suitable for your climate, water supply, and growing season.\n2. Follow locally recommended nursery, transplanting, or direct-seeding practices.\n3. Manage irrigation according to the cultivation method and crop stage; continuous flooding is not necessary for every system.\n4. Monitor weeds, stem borers, and leaf diseases.\n5. Apply fertilizers based on soil testing and regional recommendations.\n\nWater needs and planting methods vary by region, so check guidance from your local agricultural extension service.";
      suggestions = [
        "How can I save irrigation water?",
        "How should I manage crop pests?",
        "How do I find farm labour?",
      ];
    }

    // 5. Irrigation and water
    else if (
      /\b(irrigation|water|watering|drip|sprinkler|drought)\b/.test(
        question
      ) ||
      question.includes("सिंचाई") ||
      question.includes("पानी")
    ) {
      category = "irrigation";
      reply =
        "💧 Irrigation tips:\n\n1. Check soil moisture before watering.\n2. Consider crop type, growth stage, soil type, and weather.\n3. Drip irrigation can reduce water waste for suitable crops and setups.\n4. Avoid excessive watering and waterlogging.\n5. Inspect pipes, pumps, and irrigation equipment for leaks.\n\nThe correct irrigation schedule depends on your crop and local conditions.";
      suggestions = [
        "How can I improve soil health?",
        "What should I know about wheat care?",
        "How do I find irrigation equipment?",
      ];
    }

    // 6. Soil health
    else if (
      /\b(soil|fertility|fertilizer|fertiliser|compost|manure|nutrient|ph|organic)\b/.test(
        question
      ) ||
      question.includes("मिट्टी") ||
      question.includes("खाद")
    ) {
      category = "soil";
      reply =
        "🌱 Soil health tips:\n\n1. Get your soil tested to understand its pH and nutrient levels.\n2. Use fertilizers according to test results and crop requirements.\n3. Add suitable, well-decomposed organic matter where appropriate.\n4. Rotate crops and consider legumes to support soil health.\n5. Prevent erosion and avoid excessive fertilizer application.\n\nA soil test is more reliable than guessing which fertilizer your field needs.";
      suggestions = [
        "How should I care for wheat?",
        "How can I manage crop pests?",
        "How can I conserve water?",
      ];
    }

    // 7. Pests and diseases
    else if (
      /\b(pest|insect|disease|fungus|fungal|aphid|worm|weed|blight|rust|infection|spray|pesticide|insecticide|fungicide)\b/.test(
        question
      ) ||
      question.includes("कीट") ||
      question.includes("बीमारी") ||
      question.includes("रोग") ||
      question.includes("कीटनाशक")
    ) {
      category = "pest-management";
      reply =
        "🐛 Crop pest and disease guidance:\n\n1. Identify the crop and the affected plant parts.\n2. Check how widespread the symptoms are and whether pests are visible.\n3. Remove affected plant material only when appropriate and monitor the crop.\n4. Consider integrated pest management, including cultural and biological methods.\n5. Before using any pesticide, confirm the pest diagnosis and use only a product registered for that crop and pest. Follow the label, protective-equipment instructions, and local agricultural guidance.\n\nI cannot reliably diagnose a specific disease from this short message. Your local KVK or agriculture officer can help identify the problem.";
      suggestions = [
        "How can I improve soil health?",
        "What should I know about wheat care?",
        "How can I conserve water?",
      ];
    }

    // 8. Weather-related farming
    else if (
      /\b(weather|rain|rainfall|monsoon|temperature|frost|heatwave|forecast)\b/.test(
        question
      ) ||
      question.includes("मौसम") ||
      question.includes("बारिश")
    ) {
      category = "weather";
      reply =
        "🌦️ Weather and farming tips:\n\n1. Check a current local weather forecast before irrigation, spraying, or harvesting.\n2. Avoid pesticide spraying when wind or rain makes application unsafe or ineffective.\n3. Make drainage arrangements where heavy rain or waterlogging is a risk.\n4. Plan harvesting and equipment use around expected weather conditions.\n\nThis assistant does not have live weather data, so please check an official local forecast before making weather-dependent decisions.";
      suggestions = [
        "How can I conserve irrigation water?",
        "How should I care for wheat?",
        "How do I book harvesting equipment?",
      ];
    }

    // 9. Crop recommendations
    else if (
      /\b(crop|crops|farming|agriculture|sowing|planting|seed|seeds|season|kharif|rabi)\b/.test(
        question
      ) ||
      question.includes("फसल") ||
      question.includes("खेती") ||
      question.includes("बीज")
    ) {
      category = "crop-guidance";
      reply =
        "🌿 Choosing and managing crops depends on your location, season, soil type, irrigation availability, and budget.\n\nStart by checking your soil test results, selecting a locally suitable crop variety, using quality seed, and following regional sowing recommendations. Crop calendars vary across India, so local agricultural guidance is important.";
      suggestions = [
        "How should I care for wheat?",
        "What should I know about rice cultivation?",
        "How can I improve soil health?",
      ];
    }

    // 10. Thanks
    else if (
      /\b(thanks|thank you|thankyou|shukriya)\b/.test(question) ||
      question.includes("धन्यवाद")
    ) {
      category = "thanks";
      reply =
        "You're welcome! 🌱 I'm happy to help. Ask me another farming question or explore agricultural services on AgriConnect.";
      suggestions = [
        "How should I care for wheat?",
        "How can I manage crop pests?",
        "How do I find a tractor?",
      ];
    }

    // 11. Default response
    else {
      category = "general";
      reply =
        "🌱 I'm the AgriConnect Agriculture Assistant. I can currently help with wheat, rice, irrigation, soil health, crop pests, general crop guidance, and finding agricultural services.\n\nPlease ask a more specific question, such as 'How should I care for wheat?' or 'How can I improve soil health?'";
      suggestions = [
        "How should I care for wheat?",
        "How can I improve soil health?",
        "How do I find a tractor?",
      ];
    }

    return res.status(200).json({
      success: true,
      category,
      reply,
      suggestions,
    });
  } catch (error) {
    console.error("Agriculture assistant error:", error);

    return res.status(500).json({
      success: false,
      message: "The agriculture assistant could not process your question.",
    });
  }
};

module.exports = { chatWithAssistant };
