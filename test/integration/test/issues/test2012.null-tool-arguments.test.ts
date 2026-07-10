/**
 * Regression test for https://github.com/modelcontextprotocol/typescript-sdk/issues/2012
 *
 * Some JSON serializers (Go, Java, C#) emit `arguments: null` instead of omitting
 * the field or sending `{}`. The SDK should accept null as empty tool arguments.
 */

import { Client } from '@modelcontextprotocol/client';
import type { JSONRPCMessage } from '@modelcontextprotocol/core-internal';
import { InMemoryTransport } from '@modelcontextprotocol/core-internal';
import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';

describe('Issue #2012: null tools/call arguments', () => {
    test('should accept null arguments for tools with no required params', async () => {
        const mcpServer = new McpServer({
            name: 'test server',
            version: '1.0'
        });
        const client = new Client({
            name: 'test client',
            version: '1.0'
        });

        mcpServer.registerTool(
            'echo',
            {
                inputSchema: z.object({
                    message: z.string().optional()
                })
            },
            async ({ message }) => ({
                content: [
                    {
                        type: 'text',
                        text: message ?? 'ok'
                    }
                ]
            })
        );

        const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

        await Promise.all([client.connect(clientTransport), mcpServer.server.connect(serverTransport)]);

        const responses: JSONRPCMessage[] = [];
        const responsePromise = new Promise<JSONRPCMessage>(resolve => {
            clientTransport.onmessage = message => {
                responses.push(message);
                if ('id' in message && message.id === 2) {
                    resolve(message);
                }
            };
        });

        await clientTransport.send({
            jsonrpc: '2.0',
            id: 2,
            method: 'tools/call',
            params: {
                name: 'echo',
                arguments: null
            }
        });

        const response = await responsePromise;
        expect('error' in response).toBe(false);
        if ('result' in response) {
            expect(response.result).toMatchObject({
                content: [{ type: 'text', text: 'ok' }]
            });
        }
    });
});
