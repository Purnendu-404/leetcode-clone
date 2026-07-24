const axios = require('axios');

const language = {
    "c++": 54,
    "java": 62,
    "javascript": 63
}

const getLangId = (lang) => {
    return language[lang.toLowerCase()]
}

const submitBatch = async (submissions) => {
  const options = {
    method: "POST",
    url: "https://judge0-ce.com/submissions/batch",
    params: {
      base64_encoded: "true",
    },
    headers: {
      "Content-Type": "application/json",
    },
    data: {
      submissions
    },
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

module.exports = {getLangId, submitBatch}