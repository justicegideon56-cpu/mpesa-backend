import express from "express";
import axios from "axios";
import bodyParser from "body-parser";

const app = express();
app.use(bodyParser.json());

const SHORTCODE = "YOUR_TILL_OR_PAYBILL";
const PASSKEY = "YOUR_DARAJA_PASSKEY";
const CONSUMER_KEY = "YOUR_KEY";
const CONSUMER_SECRET = "YOUR_SECRET";

app.post("/pay", async (req, res) => {
  const { phone, amount } = req.body;

  // Get access token
  const auth = Buffer.from(
    `${CONSUMER_KEY}:${CONSUMER_SECRET}`
  ).toString("base64");

  const tokenRes = await axios.get(
    "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
    { headers: { Authorization: `Basic ${auth}` } }
  );

  const token = tokenRes.data.access_token;

  const timestamp = new Date()
    .toISOString()
    .replace(/[^0-9]/g, "")
    .slice(0, -3);

  const password = Buffer.from(
    SHORTCODE + PASSKEY + timestamp
  ).toString("base64");

  await axios.post(
    "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
    {
      BusinessShortCode: SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: amount,
      PartyA: phone,
      PartyB: SHORTCODE,
      PhoneNumber: phone,
      CallBackURL: "https://yourbackend.com/callback",
      AccountReference: "USA Virtual Numbers",
      TransactionDesc: "Virtual Number Purchase"
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );

  res.json({ message: "Check your phone to complete payment" });
});

app.listen(3000);
    
