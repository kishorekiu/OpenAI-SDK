import "dotenv/config";
import { Agent, run } from "@openai/agents";

const helloAgent = new Agent({
  name: "Hello Agent",
  instructions: "You are an Agent that always says hello world",
});

const helloAgentWithName = new Agent({
  name: "Hello Agent",
  instructions: "You are an Agent that always says hello world with users name",
});

run(helloAgent, "Hey There, My Name is Kishore")
  .then((result) => console.log(result.finalOutput))
run(helloAgentWithName, "Hey There, My Name is Kishore")
  .then((result) => console.log(result.finalOutput))