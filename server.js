const express = require("express");
const app = express();
app.use(express.json());

app.get("/", (req, res) => res.send("Currency bot is running"));

app.post("/webhook", async (req, res) => {
  const params = req.body.queryResult.parameters;
  const amount = params["unit-currency"].amount;
  const from = params["unit-currency"].currency;
  const to = params["currency-name"];

  try {
    const response = await fetch(`https://open.er-api.com/v6/latest/${from}`);
    const data = await response.json();
    const rate = data.rates[to];
    if (!rate) throw new Error("Rate not found");

    const result = (amount * rate).toFixed(2);
    return res.json({ fulfillmentText: `${amount} ${from} = ${result} ${to}` });
  } catch (err) {
    console.error(err);
    return res.json({
      fulfillmentText: "Sorry, I couldn't fetch the rate right now. Please try again later.",
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));