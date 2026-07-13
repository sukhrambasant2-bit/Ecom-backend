// @desc    Advanced Financial & Payment Gateway Integration Engine (Chapter 13)
// @route   POST /api/v1/payment/process
// @access  Private/User
exports.processPayment = async (req, res) => {
  try {
    const { orderId, paymentMethod, amount, paymentDetails, simulateStatus } = req.body;

    // 1. Mandatory Fields Validation
    if (!orderId || !paymentMethod || !amount) {
      return res.status(400).json({
        success: false,
        message: "Missing Critical Transaction Parameters: orderId, paymentMethod, and amount are required."
      });
    }

    // 2. Strict Payment Method Gateway Router
    const method = paymentMethod.toUpperCase();
    const transactionId = "TXN-" + method + "-" + Math.floor(10000000 + Math.random() * 90000000);
    
    let gatewayResponse = {};

    // 3. Conditional Architecture based on Payment Choice
    switch (method) {
      case "UPI":
        if (!paymentDetails?.vpa) {
          return res.status(400).json({ success: false, message: "Virtual Payment Address (VPA/UPI ID) is mandatory for UPI transactions." });
        }
        gatewayResponse = { gateway: "NPCI_RAZORPAY", vpa: paymentDetails.vpa, mode: "Instant Push" };
        break;

      case "CREDIT_CARD":
      case "DEBIT_CARD":
        if (!paymentDetails?.cardNumber || !paymentDetails?.expiry || !paymentDetails?.cvv) {
          return res.status(400).json({ success: false, message: "Card Number, Expiry Date, and CVV are mandatory for Card transactions." });
        }
        // Masking card number for security PCI-DSS compliance
        const maskedCard = `XXXX-XXXX-XXXX-${paymentDetails.cardNumber.slice(-4)}`;
        gatewayResponse = { gateway: "STRIPE_SECURE", cardType: method, cardDetails: maskedCard };
        break;

      case "NET_BANKING":
        if (!paymentDetails?.bankCode) {
          return res.status(400).json({ success: false, message: "Bank Code (e.g., SBI, HDFC, ICICI) is required for Net Banking." });
        }
        gatewayResponse = { gateway: "CCAvenue", bank: paymentDetails.bankCode };
        break;

      case "WALLET":
        if (!paymentDetails?.walletName) {
          return res.status(400).json({ success: false, message: "Wallet Name (e.g., Paytm, PhonePe) is required." });
        }
        gatewayResponse = { gateway: "PAYTM_CORE", wallet: paymentDetails.walletName };
        break;

      case "COD":
        return res.status(200).json({
          success: true,
          message: "Cash on Delivery Option Initialized Successfully.",
          transaction: {
            transactionId,
            orderId,
            paymentMethod: "COD",
            amount,
            status: "PLACED_PENDING_COD",
            details: { message: "Collect cash upon delivery verification." }
          }
        });

      default:
        return res.status(400).json({
          success: false,
          message: "Unsupported Payment Mode. Valid Options: UPI, CREDIT_CARD, DEBIT_CARD, NET_BANKING, WALLET, COD"
        });
    }

    // 4. Handle Payment Failure / Retry Scenario Simulation
    if (simulateStatus === "FAIL") {
      return res.status(402).json({
        success: false,
        message: "Transaction Declined by Issuing Bank / Gateway Timeout.",
        transactionId,
        orderId,
        paymentMethod: method,
        amount,
        status: "PAYMENT_FAILED",
        gatewayDiagnostics: gatewayResponse,
        recoveryAction: {
          instruction: "Please re-initiate payment using the retry endpoint.",
          retryEndpoint: "POST /api/v1/payment/process"
        }
      });
    }

    // 5. Successful Payment Pipeline Output
    return res.status(200).json({
      success: true,
      message: "Payment Authorized and Captured Successfully.",
      transaction: {
        transactionId,
        orderId,
        paymentMethod: method,
        amount,
        status: "PAYMENT_SUCCESS",
        timestamp: new Date().toISOString(),
        gatewayReceipt: gatewayResponse
      },
      refundEngineStatus: {
        isEligible: true,
        policy: "100% Refundable within 7 days if order is cancelled or failed post-capture.",
        refundTriggerRoute: `POST /api/v1/payment/refund/${transactionId}`
      }
    });

  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Refund Initiation Engine for Cancelled/Failed Orders
// @route   POST /api/v1/payment/refund/:transactionId
// @access  Private/Admin-System
exports.initiateRefund = async (req, res) => {
  try {
    const { transactionId } = req.params;
    const { reason, refundAmount } = req.body;

    if (!reason || !refundAmount) {
      return res.status(400).json({
        success: false,
        message: "Refund parameters missing. Provide 'reason' and 'refundAmount'."
      });
    }

    const refundId = "REF-" + Math.floor(10000000 + Math.random() * 90000000);

    return res.status(200).json({
      success: true,
      message: "Refund Process Dispatched to Gateway Node.",
      refundDetails: {
        refundId,
        originalTransactionId: transactionId,
        status: "REFUND_INITIATED",
        amountRefunded: refundAmount,
        reasonForRefund: reason,
        estimatedSettlement: "3-5 Working Days"
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
