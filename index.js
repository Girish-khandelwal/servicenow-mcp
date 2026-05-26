import axios from "axios";

import { Server } from "@modelcontextprotocol/sdk/server/index.js";

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import {
  ListToolsRequestSchema,
  CallToolRequestSchema
} from "@modelcontextprotocol/sdk/types.js";

// ======================================
// SERVER
// ======================================

const server = new Server(
  {
    name: "servicenow-mcp",
    version: "1.0.0"
  },
  {
    capabilities: {
      tools: {}
    }
  }
);

// ======================================
// SERVICENOW CONFIG
// ======================================

const SN_INSTANCE =
  "https://dev196851.service-now.com";

const auth = {
  username: "admin",
  password: "Uywx^M1$Tr6A"
};

// ======================================
// AXIOS CLIENT
// ======================================

const api = axios.create({
  baseURL: `${SN_INSTANCE}/api/now/table`,
  auth,
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json"
  }
});

// ======================================
// LIST TOOLS
// ======================================

server.setRequestHandler(
  ListToolsRequestSchema,

  async () => {

    return {
      tools: [

        // ==============================
        // CREATE RECORD
        // ==============================

        {
          name: "create_record",

          description:
            "Create record on any ServiceNow table",

          inputSchema: {
            type: "object",

            properties: {

              tableName: {
                type: "string",
                description:
                  "ServiceNow table name"
              },

              fields: {
                type: "object",
                description:
                  "Field values for new record"
              }
            },

            required: [
              "tableName",
              "fields"
            ]
          }
        },

        // ==============================
        // UPDATE RECORD
        // ==============================

        {
          name: "update_record",

          description:
            "Update ServiceNow record by sys_id",

          inputSchema: {
            type: "object",

            properties: {

              tableName: {
                type: "string"
              },

              sys_id: {
                type: "string"
              },

              fields: {
                type: "object"
              }
            },

            required: [
              "tableName",
              "sys_id",
              "fields"
            ]
          }
        },

        // ==============================
        // GET RECORDS
        // ==============================

        {
          name: "get_records",

          description:
            "Query records from ServiceNow table",

          inputSchema: {
            type: "object",

            properties: {

              tableName: {
                type: "string"
              },

              query: {
                type: "string",
                description:
                  "sysparm_query string"
              },

              limit: {
                type: "number",
                description:
                  "Maximum records"
              }
            },

            required: [
              "tableName"
            ]
          }
        },

        // ==============================
        // DELETE RECORD
        // ==============================

        {
          name: "delete_record",

          description:
            "Delete record from ServiceNow table",

          inputSchema: {
            type: "object",

            properties: {

              tableName: {
                type: "string"
              },

              sys_id: {
                type: "string"
              }
            },

            required: [
              "tableName",
              "sys_id"
            ]
          }
        },

        // ==============================
        // GET SINGLE RECORD
        // ==============================

        {
          name: "get_record_by_sys_id",

          description:
            "Get single record using sys_id",

          inputSchema: {
            type: "object",

            properties: {

              tableName: {
                type: "string"
              },

              sys_id: {
                type: "string"
              }
            },

            required: [
              "tableName",
              "sys_id"
            ]
          }
        }
      ]
    };
  }
);

// ======================================
// TOOL EXECUTION
// ======================================

server.setRequestHandler(
  CallToolRequestSchema,

  async (request) => {

    const {
      name,
      arguments: args
    } = request.params;

    try {

      // ==============================
      // CREATE RECORD
      // ==============================

      if (name === "create_record") {

        const response =
          await api.post(
            `/${args.tableName}`,
            args.fields
          );

        return {
          content: [
            {
              type: "text",

              text: JSON.stringify(
                response.data,
                null,
                2
              )
            }
          ]
        };
      }

      // ==============================
      // UPDATE RECORD
      // ==============================

      if (name === "update_record") {

        const response =
          await api.patch(
            `/${args.tableName}/${args.sys_id}`,
            args.fields
          );

        return {
          content: [
            {
              type: "text",

              text: JSON.stringify(
                response.data,
                null,
                2
              )
            }
          ]
        };
      }

      // ==============================
      // GET RECORDS
      // ==============================

      if (name === "get_records") {

        const response =
          await api.get(
            `/${args.tableName}`,
            {
              params: {
                sysparm_query:
                  args.query || "",

                sysparm_limit:
                  args.limit || 10
              }
            }
          );

        return {
          content: [
            {
              type: "text",

              text: JSON.stringify(
                response.data,
                null,
                2
              )
            }
          ]
        };
      }

      // ==============================
      // DELETE RECORD
      // ==============================

      if (name === "delete_record") {

        await api.delete(
          `/${args.tableName}/${args.sys_id}`
        );

        return {
          content: [
            {
              type: "text",

              text:
                "Record deleted successfully"
            }
          ]
        };
      }

      // ==============================
      // GET RECORD BY SYS_ID
      // ==============================

      if (name === "get_record_by_sys_id") {

        const response =
          await api.get(
            `/${args.tableName}/${args.sys_id}`
          );

        return {
          content: [
            {
              type: "text",

              text: JSON.stringify(
                response.data,
                null,
                2
              )
            }
          ]
        };
      }

      throw new Error("Unknown tool");

    } catch (error) {

      return {
        content: [
          {
            type: "text",

            text: JSON.stringify(
              {
                error:
                  error.response?.data ||
                  error.message
              },
              null,
              2
            )
          }
        ],

        isError: true
      };
    }
  }
);

// ======================================
// START SERVER
// ======================================

async function main() {

  const transport =
    new StdioServerTransport();

  await server.connect(transport);
}

main();