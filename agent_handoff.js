import "dotenv/config";
import { Agent, run, tool } from "@openai/agents";
import z from "zod";
import fs from "node:fs/promises";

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

const receptionAgent = new Agent({
  name: "Reception Agent",
  instructions: "you are the customer facing agent expert in understanding what customer needs and then handoff them to the right agnet",
  handoffDescription: `you have two agents available:
    - salesAgent: expert in handling queries like all plans and pricing available, good for new customers .
    - refundAgent: expert in handling user queries for existing customers and issue refunds and help them
  `,
  handoffs: [salesAgent, refundAgent]
})

const runAgent = async (query = '') => {
  const result = await run(receptionAgent, query);
  console.log(`Result: `, result.finalOutput);
  console.log(`History:  `, result.history);
}

// runAgent("Hey there, can you tell me what plans are available?")
runAgent("Hey there, I am customer havinf id cust_123 and I want to have a refund request as I am facing slow speed internet issues")