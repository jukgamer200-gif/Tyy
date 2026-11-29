// One-off data migration: re-brand pre-existing seed fixtures to the demo accounts.
import pg from "pg";
const { Client } = pg;
const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const steps = [
  ["server_instances owner_email", `UPDATE server_instances SET owner_email='demo@rexacloud.io' WHERE owner_email=''`],
  ["orders customer", `UPDATE orders SET customer_email='demo@rexacloud.io', customer_name='Demo Customer' WHERE customer_email='architect@rexacloud.io'`],
  ["orders status", `UPDATE orders SET status='provisioned' WHERE status='active'`],
  ["tickets customer", `UPDATE support_tickets SET customer_email='demo@rexacloud.io' WHERE customer_email='architect@rexacloud.io'`],
];
for (const [label, sql] of steps) {
  const r = await client.query(sql);
  console.log(label, "->", r.rowCount, "row(s)");
}
await client.end();
