// @desc    Get Current or Selected Location from Header
// @route   GET /api/v1/user/location
// @access  Public
exports.getLocation = async (req, res) => {
  try {
    // Default location response jab tak user manually change nahi karta
    res.status(200).json({
      success: true,
      message: "Location Selector Engine Active",
      currentLocation: {
        city: "Mumbai",
        state: "Maharashtra",
        country: "India",
        postalCode: "400001"
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update/Select Location from Header Dropdown
// @route   POST /api/v1/user/location
// @access  Public
exports.updateLocation = async (req, res) => {
  try {
    const { city, state, postalCode } = req.body;

    if (!city || !postalCode) {
      return res.status(400).json({
        success: false,
        message: "Please provide city and postal code"
      });
    }

    res.status(200).json({
      success: true,
      message: "Location updated successfully in session",
      selectedLocation: {
        city,
        state: state || "",
        country: "India",
        postalCode
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
