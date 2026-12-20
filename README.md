# LeadPredictor

A responsive campaign calculator for forecasting the prospects, leads, and customers needed to reach a revenue goal.

## Run locally

```sh
npm install
npm run dev
```

## Calculations

- Customers = total revenue / average order value (rounded up to a whole customer).
- Leads = customers × 100 / lead response rate.
- Prospects = leads × 100 / prospect response rate.

The campaign chart shows the cumulative forecast by month. The interface defaults to Bulgarian and also supports English and German, along with USD, EUR, GBP, and BGN.
