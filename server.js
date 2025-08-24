import express from "express";
import crypto from "crypto";
import path from "path";
import Razorpay from "razorpay";
import { fileURLToPath } from "url";

const app = express();
const PORT = process.env.PORT || 3000;

// __dirname fix (ESM modules में)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Temporary memory storage (real project में DB use करना)
let tokens = {};

// ✅ Razorpay instance (अपना secret डालना होगा)
const razorpay = new Razorpay({
  key_id: "rzp_test_R8fqj60Olnlc0T",   // तुम्हारा Razorpay test key_id
  key_secret: "YOUR_SECRET_KEY"        // Razorpay dashboard से लो
});

// ✅ Payment success route
app.get("/payment-success", async (req, res) => {
  const paymentId = req.query.payment_id;

  try {
    // Verify payment
    const payment = await razorpay.payments.fetch(paymentId);

    if (payment.status === "captured") {
      // Generate unique token
      const token = crypto.randomBytes(16).toString("hex");
      tokens[token] = { used: false };

      // Redirect to download with token
      res.redirect("/download?token=" + token);
    } else {
      res.send("❌ Payment not verified");
    }
  } catch (error) {
    console.error(error);
    res.send("❌ Error verifying payment");
  }
});

// ✅ Download route
app.get("/download", (req, res) => {
  const token = req.query.token;

  if (tokens[token] && !tokens[token].used) {
    tokens[token].used = true; // Expire कर दो

    // Local file serve (PDF तुम्हारे repo में files/ फोल्डर में होगी)
    const filePath = path.join(__dirname, "files/janm-pdf.pdf");
    res.download(filePath);
  } else {
    res.send("❌ This link has expired. Please make a new payment.");
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));