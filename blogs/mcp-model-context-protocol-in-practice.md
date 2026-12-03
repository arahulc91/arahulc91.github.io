---
title: Model Context Protocol (MCP) in Practice: Giving Agents Real Tools
date: 2026-12-03
readTime: 7
tags: ai, mcp, agents, typescript
description: A practical look at the Model Context Protocol, what problem it solves, and how to build a small MCP server that lets an AI agent discover and call your tools.
---

# Model Context Protocol (MCP) in Practice: Giving Agents Real Tools

Every team building AI agents ends up writing the same glue: a function to search the database, another to create a ticket, another to read a file, each wired into one specific model or framework. The **Model Context Protocol (MCP)** is an attempt to standardise that glue so a tool written once can be used by any compatible agent.

## The problem MCP solves

Without a standard, N agents and M tools means N x M custom integrations. With MCP, a tool is exposed by a **server**, and any **client** (an editor, a chat app, your own agent) can discover and call it using the same protocol.

An MCP server can expose three kinds of things:
- **Tools**: functions the model can call, such as `searchOrders` or `createIssue`
- **Resources**: read-only data the client can load into context, such as files or records
- **Prompts**: reusable prompt templates the user can trigger

## How a conversation works

1. The client connects to the server (over stdio for local tools, or HTTP for remote ones).
2. The client asks the server what it offers. The server replies with each tool's name, description and a JSON schema for its inputs.
3. The model decides it needs a tool and produces a call that matches the schema.
4. The client sends the call to the server, which runs it and returns the result.
5. The result goes back into the model's context and the loop continues.

The important point is step 2. The model never sees your code, only the **name, description and schema**. Those three things are your real interface, so write them carefully.

## A minimal server

Here is the shape of a small TypeScript server using the official SDK. The tool looks up a customer by email.

```
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({ name: "crm", version: "1.0.0" });

server.tool(
  "findCustomer",
  "Look up a customer by exact email address. Returns name, plan and status.",
  { email: z.string().email() },
  async ({ email }) => {
    const customer = await db.customers.findByEmail(email);
    return {
      content: [{ type: "text", text: JSON.stringify(customer ?? { found: false }) }],
    };
  }
);

await server.connect(new StdioServerTransport());
```

Point a compatible client at this process and the agent can now answer questions about customers without any bespoke integration.

## Lessons for designing good tools

- **Keep tools small and specific.** `findCustomer` beats a single `database` tool that accepts raw SQL.
- **Describe when to use the tool, not just what it does.** The description is a prompt.
- **Return compact, structured results.** Large payloads burn context and confuse the model.
- **Make errors readable.** Return a clear message the model can act on, such as "no customer with that email", rather than a stack trace.
- **Treat every call as untrusted input.** The model can be manipulated by content it reads. Validate arguments and enforce permissions in the server, not in the prompt.

## Security matters more than convenience

An MCP server is a door into your systems. Give it the least privilege it needs, prefer read-only tools by default, and require explicit confirmation for anything destructive. If a server can both read private data and send data out, a prompt injection in the data can exfiltrate it.

## Wrapping up

MCP is not magic. It is a boring, useful standard, and boring is exactly what integration layers should be. Start with one read-only tool over stdio, write an excellent description, and expand from there.
