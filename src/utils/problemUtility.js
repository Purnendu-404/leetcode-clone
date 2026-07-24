const axios = require("axios");

const language = {
  "c++": 54,
  "java": 62,
  "javascript": 63
};

const getLangId = (lang) => {
  return language[lang?.toLowerCase()];
};

const submitBatch = async (submissions) => {
  try {
    const response = await axios.post(
      "http://localhost:2358/submissions/batch",
      { submissions },
      {
        params: {
          base64_encoded: "false"
        }
      }
    );

    return response.data;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const submitToken = async (tokens) => {
  while (true) {
    try {
      const response = await axios.get(
        "http://localhost:2358/submissions/batch",
        {
          params: {
            tokens: tokens.join(","),
            base64_encoded: "false"
          }
        }
      );

      const results = response.data.submissions;

      const finished = results.every(
        (submission) => submission.status.id > 2
      );

      if (finished) {
        return results;
      }

      await delay(1000);
    } catch (err) {
      console.error(err);
      throw err;
    }
  }
};

module.exports = {
  getLangId,
  submitBatch,
  submitToken
};