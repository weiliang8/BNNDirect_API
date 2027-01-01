const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/async");
const titleMatchAccuracy = require("../utils/titleMatchAccuracy")


// @desc Get all courses
// @route GET /api/search/
// @access Public

exports.getResults = async (req, res) => {
  try {
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "title is required",
      });
    }

    const params = new URLSearchParams({
      q: `${title} site:bnnbloomberg.ca`,
      count: "10",
      search_lang: "en",
    });

    const response = await fetch(
      `https://api.search.brave.com/res/v1/web/search?${params}`,
      {
        headers: {
          Accept: "application/json",
          "X-Subscription-Token": process.env.BRAVE_SEARCH_API_KEY,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Brave API error: ${response.status}`);
    }

    const data = await response.json();

    const results =
      data.web?.results?.map((item) => ({
        title: item.title,
        link: item.url,
        snippet: item.description,
      })) || [];

    // The BNNDirect extension reads `result` and `titleAccuracy`.
    // With no results, accuracy 0 makes it show "Article Match Not Found".
    let result = { title: "", url: "" };
    let titleAccuracy = 0;
    for (const item of results) {
      const accuracy = titleMatchAccuracy(title, item.title);
      if (accuracy > titleAccuracy) {
        result = { title: item.title, url: item.link };
        titleAccuracy = accuracy;
      }
    }

    return res.status(200).json({
      success: true,
      result,
      titleAccuracy,
      count: results.length,
      results,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};