import "dotenv/config";
import { Agent, run, tool } from "@openai/agents";
import z from "zod";
import fs from "node:fs/promises";

const fetchAvailablePlans = tool({
  name: "fetch_available_plans",
  description: "fetches the available plans for internet",
  parameters: z.object({}),
  execute: async () => {
    return [
      { plan_id: "1", price_inr: 399, speed: "30MB/s" },
      { plan_id: "2", price_inr: 999, speed: "100MB/s" },
      { plan_id: "3", price_inr: 1499, speed: "200MB/s" },
    ];
  },
});

const processRefund = tool({
  name: "process_refund",
  description: "This tool preocesses a refund for a customer",
  parameters: z.object({
    customerId: z.string().describe("Id of a customer"),
    reason: z.string().describe("resaon for refund"),
  }),
  execute: async ({ customerId, reason }) => {
    fs.appendFile(
      "./refunds.txt",
      `Refund for Customer having ID ${customerId} for ${reason}`,
      "utf-8"
    );
    return { refundIssues: true };
  },
});

const refundAgent = new Agent({
  name: "Refund Agent",
  instructions: "You are an expert in issuing refunds to the customer",
  tools: [processRefund],
});

const salesAgent = new Agent({
  name: "sales agent",
  instructions: `you are an expert sales agent for an internet broadband company, talk to the user and help them what they need`,
  tools: [
    fetchAvailablePlans,
    refundAgent.asTool({
      toolName: "refund_expert",
      toolDescription: "handles refund operations and requests",
    }),
  ],
});

const runAgent = async (query = "") => {
  const result = await run(salesAgent, query);
  console.log(result.finalOutput);
};

// runAgent("Hey there, I want to know the available plans");
runAgent("I had a plan 399. I need a refund right now. my cus id is cust22 because of i am shifting to a new place");
