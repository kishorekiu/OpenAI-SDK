import "dotenv/config";
import { Agent, run, tool } from "@openai/agents";
import { z } from "zod"
import axios from "axios";

const getWeatherResultSchema = z.object({
  city: z.string().describe("Name of the city"),
  degree_c: z.number().describe("the degree celcius of the weather"),
  condition: z.string().optional().describe("condition of the weather"),
})

const getWeatherTool = tool({
  name: "Get Weather",
  description: "return the current weather information for the given city",
  parameters: z.object({
    city: z.string().describe("name of the city"),
  }),
  execute: async ({ city }) => {
    const url = `https://wttr.in/${city.toLowerCase()}?format=%C+%t`;
    const response = await axios.get(url, { responseType: "text" });
    return `The weather of ${city} is ${response.data}`
  }
});

const sendEmailTool = tool({
  name: "send_email",
  description: "this tool sends an email",
  parameters: z.object({
    toEmail: z.string().describe("Recepient email address"),
    subject: z.string().describe("this is a subject of email"),
    body: z.string().describe("this is body of email")
  }),
  execute: async ({ toEmail, subject, body }) => {

  }
})

const agent = new Agent({
  name: "Whether agent",
  instructions: "you are an expert weather agent that helps user to tell weather report",
  tools: [getWeatherTool, sendEmailTool],
  outputType: getWeatherResultSchema
})

async function main(query = '') {
  const result = await run(agent, query)
  console.log("Result: ", result.finalOutput);
}

main("What is the weather of navi mumbai")